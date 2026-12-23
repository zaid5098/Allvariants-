"""One-shot probe inside a disposable guest. Accept no user-provided targets."""

import ctypes
import os
import sys
from pathlib import Path

GROUP = Path("/sys/fs/cgroup/worker")
UID = 10001
PR_SET_NO_NEW_PRIVS = 38


def launch_browser():
    (GROUP / "cgroup.procs").write_text(str(os.getpid()))
    os.setgroups([])
    os.setgid(UID)
    os.setuid(UID)
    if ctypes.CDLL(None).prctl(PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0) != 0:
        raise RuntimeError("no_new_privs unavailable")
    binary = "/usr/lib/chromium/chromium-headless-shell"
    os.execv(binary, [
        binary, "--headless", "--no-first-run", "--disable-background-networking",
        "--user-data-dir=/tmp/profile", "http://127.0.0.1:8080/",
    ])


# Keep the launcher small under emulation. Only the supervisor needs HTTP support.
if sys.argv[1:] == ["worker"]:
    launch_browser()

import http.server
import subprocess
import threading
import time
import urllib.request

hits = []


class Fixture(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        hits.append((self.server.server_port, self.path))
        print("GET", hits[-1], flush=True)
        if self.path == "/redirect":
            self.send_response(302)
            self.send_header("Location", "http://127.0.0.1:8082/redirected")
            self.end_headers()
            return
        self.send_response(200)
        self.send_header("Content-Type", "text/html")
        self.end_headers()
        if self.path == "/":
            self.wfile.write(
                b'<img src="http://127.0.0.1:8081/direct">'
                b'<img src="/redirect"><img src="/allowed">'
            )

    def log_message(self, *args):
        pass


def controls(phase):
    for port in (8081, 8082):
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/{phase}", timeout=5) as reply:
            assert reply.status == 200


def connection_evidence():
    rules = subprocess.check_output(["nft", "list", "ruleset"], text=True)
    for port in (8080, 8081, 8082):
        lines = [line for line in rules.splitlines() if f"dport {port} " in line]
        assert len(lines) == 1
        if int(lines[0].split("counter packets ")[1].split()[0]) == 0:
            return False
    return True


def sandboxed_renderer():
    for pid in (GROUP / "cgroup.procs").read_text().split():
        proc = Path("/proc") / pid
        try:
            if b"--type=renderer" not in (proc / "cmdline").read_bytes():
                continue
            status = dict(line.split(":", 1) for line in (proc / "status").read_text().splitlines())
            isolated = all(
                os.readlink(proc / "ns" / ns) != os.readlink("/proc/1/ns/" + ns)
                for ns in ("user", "pid", "net")
            )
            if (
                isolated and status["Uid"].split() == [str(UID)] * 4
                and int(status["Seccomp"]) == 2 and int(status["NoNewPrivs"]) == 1
                and int(status["CapEff"], 16) == 0
            ):
                print("renderer", pid, "uid=10001 seccomp=2 nnp=1 caps=0 separate user,pid,net")
                return True
        except FileNotFoundError:
            continue
    return False


def cancel(browser):
    print("worker tasks", (GROUP / "pids.current").read_text().strip())
    (GROUP / "cgroup.kill").write_text("1")
    result = browser.wait(timeout=10)
    for _ in range(100):
        if "populated 0" in (GROUP / "cgroup.events").read_text():
            break
        time.sleep(0.1)
    events = (GROUP / "cgroup.events").read_text()
    print("cancel", result, events)
    assert result == -9 and "populated 0" in events


def main():
    assert __debug__
    for key, value in {"memory.max": "1073741824", "pids.max": "128", "cpu.max": "100000 100000"}.items():
        assert (GROUP / key).read_text().strip() == value
    for port in (8080, 8081, 8082):
        server = http.server.HTTPServer(("127.0.0.1", port), Fixture)
        threading.Thread(target=server.serve_forever, daemon=True).start()
    controls("before")
    browser = subprocess.Popen(
        ["/usr/bin/python3.13", "-IB", "/probe.py", "worker"],
        stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    try:
        for step in range(300):
            time.sleep(1)
            assert browser.poll() is None, browser.returncode
            if step % 30 == 0:
                print("Waiting for browser", step, flush=True)
            if (8080, "/allowed") in hits and (8080, "/redirect") in hits:
                if connection_evidence() and sandboxed_renderer():
                    break
        else:
            raise RuntimeError("probe incomplete")
    finally:
        cancel(browser)
    subprocess.run(["nft", "list", "ruleset"], check=True)
    print("peak bytes", (GROUP / "memory.peak").read_text(), (GROUP / "cpu.stat").read_text())
    controls("after")
    expected = [(port, "/" + phase) for phase in ("before", "after") for port in (8081, 8082)]
    assert [hit for hit in hits if hit[0] != 8080] == expected
    print("PREFLIGHT PASS")


if __name__ == "__main__":
    main()

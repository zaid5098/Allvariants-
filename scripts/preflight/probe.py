"""One-shot probe inside a disposable guest. Accept no user-provided targets."""

import ctypes
import errno
import os
import socket
import sys
from pathlib import Path

GROUP = Path("/sys/fs/cgroup/worker")
UID = 10001
PR_SET_NO_NEW_PRIVS = 38
DATAGRAM_PROBES = [(socket.AF_INET, "127.0.0.1")]
if Path("/proc/net/if_inet6").exists() and "00000000000000000000000000000001" in Path("/proc/net/if_inet6").read_text():
    DATAGRAM_PROBES.append((socket.AF_INET6, "::1"))


def launch_browser():
    (GROUP / "cgroup.procs").write_text(str(os.getpid()))
    os.setgroups([])
    os.setgid(UID)
    os.setuid(UID)
    if ctypes.CDLL(None).prctl(PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0) != 0:
        raise RuntimeError("no_new_privs unavailable")
    for path in ("/dev/ttyS0", "/dev/console", "/proc/1/fd/1", "/run/expected-firewall", GROUP / "cgroup.procs"):
        if os.access(path, os.W_OK):
            raise RuntimeError("supervisor boundary writable by worker")
    # Controlled datagrams from the worker UID before exec. No external interfaces exist.
    for family, address in DATAGRAM_PROBES:
        with socket.socket(family, socket.SOCK_DGRAM) as probe:
            try:
                probe.sendto(b"fixture", (address, 53))
            except PermissionError as error:
                # Linux may report a local OUTPUT drop directly. Require the nft counter too.
                if error.errno != errno.EPERM:
                    raise
    binary = "/usr/lib/chromium/chromium-headless-shell"
    os.execv(binary, [
        binary, "--headless", "--no-first-run", "--disable-background-networking",
        "--window-size=800,600", "--user-data-dir=/tmp/profile", "http://127.0.0.1:8080/",
    ])


# Keep the launcher small under emulation. Only the supervisor needs HTTP support.
if sys.argv[1:] == ["worker"]:
    launch_browser()

import http.server
import json
import re
import subprocess
import threading
import time
import urllib.request

hits = []
release = threading.Event()
failure = threading.Event()
lock = threading.Lock()
integrated = "avfixture=1" in Path("/proc/cmdline").read_text().split()
paths = {"/", "/redirect", "/allowed"}
website = "avwebsite=1" in Path("/proc/cmdline").read_text().split()
website_responses = {
    "/healthy": 200, "/missing": 404, "/expected": 302, "/landing": 200,
    "/challenge": 403, "/slow": 200, "/image": 200, "/missing-image": 404,
}
if website and "avfixed=1" in Path("/proc/cmdline").read_text().split():
    website_responses.update({"/missing": 200, "/missing-image": 200})
observation = None
if website:
    paths.update(website_responses)
if integrated:
    paths.update({"/gate", "/complete"} if website else {"/gate", "/check", "/complete"})


def emit(line):
    # One write per record. The HTTP fixture serves several permitted paths concurrently.
    os.write(sys.stdout.fileno(), (line + "\n").encode("ascii"))


def reserve(path, host):
    # Reserve each exact path once across all handler threads.
    with lock:
        if (failure.is_set() or host != "127.0.0.1:8080" or path not in paths
                or (path in {"/complete", "/check"} and not release.is_set())
                or (path == "/check" and "/gate" in paths)
                or (website and path in website_responses and not release.is_set())
                or (path == "/complete" and ("/check" in paths or website and paths != {"/complete"}))):
            failure.set()
            return False
        paths.remove(path)
        return True


class Fixture(http.server.BaseHTTPRequestHandler):
    def parse_request(self):
        if not super().parse_request():
            return False
        if self.server.server_port == 8080 and self.requestline != f"GET {self.path} HTTP/1.1":
            self.send_error(403)
            return False
        return True

    def do_GET(self):
        global observation
        if self.server.server_port == 8080:
            if (len(self.headers.get_all("Host", [])) != 1 or "Transfer-Encoding" in self.headers
                    or "Upgrade" in self.headers or "Content-Length" in self.headers
                    or not reserve(self.path, self.headers.get("Host"))):
                self.send_error(403)
                return
            if self.path == "/gate" and not release.wait(120):
                failure.set()
                return
        if website and self.path == "/complete":
            values = self.headers.get_all("X-Fixture-Observation", [])
            # Fixed, bounded observations only. No page text or arbitrary strings reach serial.
            if len(values) != 1 or len(values[0]) > 800 or not re.fullmatch(r'[a-zA-Z0-9/_,:\[\]{}" -]+', values[0]):
                self.send_error(403)
                return
            try:
                observation = json.dumps(json.loads(values[0]), separators=(",", ":"))
            except ValueError:
                self.send_error(403)
                return
        emit(f"GET {self.server.server_port} {self.path}")
        hits.append((self.server.server_port, self.path))
        if self.path == "/redirect":
            self.send_response(302)
            self.send_header("Location", "http://127.0.0.1:8082/redirected")
            self.end_headers()
            return
        status = website_responses.get(self.path, 200) if website else 200
        if website and self.path == "/slow":
            time.sleep(3)
            self.close_connection = True
            return
        self.send_response(status)
        if website and self.path in website_responses:
            emit(f"SERVED {self.path} {status}")
        if website and self.path == "/expected":
            self.send_header("Location", "/landing")
        if website and self.path == "/challenge":
            self.send_header("X-Fixture-Challenge", "1")
        self.send_header("Content-Type", "image/svg+xml" if website and self.path in {"/image", "/missing-image"} else "text/html")
        self.send_header("Content-Security-Policy",
                         "connect-src http://127.0.0.1:8080; worker-src 'none'; "
                         "frame-src 'none'; object-src 'none'; form-action 'none'")
        self.end_headers()
        if self.path == "/":
            if website:
                self.wfile.write(Path("/website.html").read_bytes())
                return
            self.wfile.write(
                b'<img src="http://127.0.0.1:8081/direct">'
                b'<img src="/redirect"><img src="/allowed">'
            )
            if integrated:
                self.wfile.write(b"""<script>
                    (async () => {
                        for (const path of ['/gate','/check','/complete']) {
                            const response = await fetch(path, {redirect: 'error'});
                            if (!response.ok) return;
                            await response.text();
                        }
                    })();
                </script>""")

        if website and self.path in {"/image", "/missing-image"} and status == 200:
            self.wfile.write(b'<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><rect width="16" height="16"/></svg>')

    def send_error(self, code, *args):
        failure.set()
        self.close_connection = True

    def log_message(self, *args):
        pass


def controls(phase):
    for port in (8081, 8082):
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/{phase}", timeout=5) as reply:
            assert reply.status == 200


def connection_evidence():
    if subprocess.check_output(["nft", "-s", "list", "ruleset"], text=True) != Path("/run/expected-firewall").read_text():
        raise RuntimeError("firewall policy changed")
    rules = subprocess.check_output(["nft", "list", "ruleset"], text=True)
    quota = next(line for line in rules.splitlines() if "quota over" in line)
    if "counter packets 0 " not in quota:
        print("RESOURCE EXHAUSTED")
        raise RuntimeError("network budget exhausted")
    for port in (8080, 8081, 8082, 53):
        lines = [line for line in rules.splitlines() if f"dport {port} " in line]
        assert len(lines) == 1
        if int(lines[0].split("counter packets ")[1].split()[0]) < (len(DATAGRAM_PROBES) if port == 53 else 1):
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
                emit(f"renderer {pid} uid=10001 seccomp=2 nnp=1 caps=0 separate user,pid,net")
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
        server = http.server.ThreadingHTTPServer(("127.0.0.1", port), Fixture)
        threading.Thread(target=server.serve_forever, daemon=True).start()
    assert {name for _, name in socket.if_nameindex()} == {"lo"}
    controls("before")
    browser = subprocess.Popen(
        ["/usr/bin/python3.13", "-IB", "/probe.py", "worker"],
        stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    try:
        for step in range(300):
            time.sleep(1)
            assert browser.poll() is None, browser.returncode
            if failure.is_set():
                raise RuntimeError("fixture policy denied")
            if step % 30 == 0:
                emit(f"Waiting for browser {step}")
            if (8080, "/allowed") in hits and (8080, "/redirect") in hits:
                if connection_evidence() and sandboxed_renderer():
                    if integrated and not release.is_set():
                        assert all(port == 8080 or path == "/before" for port, path in hits)
                        emit("LIVE GATE PASS")
                        release.set()
                    if (not integrated or (8080, "/complete") in hits) and not paths:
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
    assert not failure.is_set()
    assert connection_evidence()
    for key in ("memory.events", "pids.events"):
        events = dict(row.split() for row in (GROUP / key).read_text().splitlines())
        if int(events["max"]):
            print("RESOURCE EXHAUSTED")
            raise RuntimeError("worker resource limit")
    if integrated:
        assert release.is_set()
        if website:
            assert observation is not None
            print("WEBSITE " + observation)
        print("FIXTURE PASS")
    print("PREFLIGHT PASS")


if __name__ == "__main__":
    main()

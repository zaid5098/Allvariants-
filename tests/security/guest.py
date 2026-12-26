"""Exercise guest decisions locally without launching a browser or contacting a host."""
from io import BytesIO
from types import SimpleNamespace
import runpy
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

GUEST = Path("scripts/preflight/probe.py")


class GuestTests(unittest.TestCase):
    def setUp(self):
        self.guest = runpy.run_path(str(GUEST))
        self.reserve = self.guest["reserve"]
        self.guest["paths"].update({"/gate", "/check", "/complete"})

    def test_premature_action_latches_denial(self):
        self.assertFalse(self.reserve("/check", "127.0.0.1:8080"))
        self.guest["release"].set()
        self.assertFalse(self.reserve("/check", "127.0.0.1:8080"))

    def test_no_second_page(self):
        self.assertTrue(self.reserve("/", "127.0.0.1:8080"))
        self.assertFalse(self.reserve("/", "127.0.0.1:8080"))

    def test_wrong_authority(self):
        self.assertFalse(self.reserve("/", "localhost:8080"))

    def test_unlisted_paths(self):
        self.assertFalse(self.reserve("/%2e/check", "127.0.0.1:8080"))

    def test_raw_http_action_and_target_must_match(self):
        for request in (b"POST /check HTTP/1.1", b"GET //check HTTP/1.1",
                        b"GET /check HTTP/1.0"):
            with self.subTest(request=request):
                handler = self.guest["Fixture"].__new__(self.guest["Fixture"])
                handler.server = SimpleNamespace(server_port=8080)
                handler.raw_requestline = request + b"\r\n"
                handler.rfile = BytesIO(b"Host: 127.0.0.1:8080\r\n\r\n")
                self.assertFalse(handler.parse_request())

    def test_website_routes_use_the_same_gate_and_reservation_lock(self):
        original = Path.read_text

        def load(flags):
            def read(path, *args, **kwargs):
                if str(path) == "/proc/cmdline":
                    return "avfixture=1 avwebsite=1 " + flags
                return original(path, *args, **kwargs)

            with patch.object(Path, "read_text", read):
                return runpy.run_path(str(GUEST))

        baseline, fixed = load(""), load("avfixed=1")
        self.assertEqual(len(baseline["paths"]), 13)
        self.assertEqual(baseline["paths"], fixed["paths"])
        expected = {**baseline["website_responses"], "/missing": 200, "/missing-image": 200}
        self.assertEqual(fixed["website_responses"], expected)
        for guest in (baseline, fixed):
            authority = "127.0.0.1:8080"
            self.assertFalse(guest["reserve"]("/healthy", authority))
            self.assertTrue(guest["failure"].is_set())
            guest["release"].set()
            self.assertFalse(guest["reserve"]("/healthy", authority))

    def test_fixture_serial_record_uses_one_write(self):
        with patch("os.write") as write:
            self.guest["emit"]("GET 8080 /missing")
        write.assert_called_once()
        self.assertEqual(write.call_args.args[1], b"GET 8080 /missing\n")

    def test_wrong_order(self):
        self.guest["release"].set()
        self.assertFalse(self.reserve("/complete", "127.0.0.1:8080"))

    def counters(self, live):
        return patch.multiple("subprocess", check_output=lambda args, **kw:
                              "baseline" if "-s" in args else live)

    def baseline(self):
        return patch.object(Path, "read_text", return_value="baseline")

    def test_changed_live_firewall_denies(self):
        with self.baseline(), patch("subprocess.check_output", return_value="different"):
            with self.assertRaisesRegex(RuntimeError, "firewall policy changed"):
                self.guest["connection_evidence"]()

    def test_missing_denial_signal(self):
        fixture = "quota over 1 mbytes counter packets 0 bytes 0 drop\n"
        for port, count in [(8080, 4), (8081, 1), (8082, 0), (53, 2)]:
            fixture += f"tcp dport {port} counter packets {count} bytes 0 drop\n"
        with self.baseline(), self.counters(fixture):
            self.assertFalse(self.guest["connection_evidence"]())

    def test_changed_isolation_input_blocks_before_download(self):
        with tempfile.TemporaryDirectory() as temp:
            directory = Path(temp) / "preflight"
            shutil.copytree(GUEST.parent, directory)
            (directory / "rules").write_text("# incomplete policy")
            check = subprocess.run(["bash", "check.sh"], cwd=directory,
                                   capture_output=True, timeout=5)
            self.assertNotEqual(check.returncode, 0)
            self.assertIn(b"rules: FAILED", check.stdout)

    def test_no_firewall_evidence(self):
        with self.baseline(), self.counters("quota over 1 mbytes counter packets 0 bytes 0"):
            with self.assertRaises(AssertionError):
                self.guest["connection_evidence"]()

    def test_quota_drop_aborts(self):
        with self.baseline(), self.counters("quota over 1 mbytes counter packets 1 bytes 60"):
            with self.assertRaises(RuntimeError):
                self.guest["connection_evidence"]()


if __name__ == "__main__":
    unittest.main()

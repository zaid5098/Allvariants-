"""Exercise guest decisions locally without launching a browser or contacting a host."""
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

    def test_wrong_order(self):
        self.guest["release"].set()
        self.assertFalse(self.reserve("/complete", "127.0.0.1:8080"))

    def test_missing_denial_signal(self):
        fixture = "quota over 1 mbytes counter packets 0 bytes 0 drop\n"
        for port, count in [(8080, 4), (8081, 1), (8082, 0), (53, 2)]:
            fixture += f"tcp dport {port} counter packets {count} bytes 0 drop\n"
        with patch("subprocess.check_output", return_value=fixture):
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
        with patch("subprocess.check_output", return_value="quota over 1 mbytes counter packets 0 bytes 0"):
            with self.assertRaises(AssertionError):
                self.guest["connection_evidence"]()

    def test_quota_drop_aborts(self):
        with patch("subprocess.check_output", return_value="quota over 1 mbytes counter packets 1 bytes 60"):
            with self.assertRaises(RuntimeError):
                self.guest["connection_evidence"]()


if __name__ == "__main__":
    unittest.main()

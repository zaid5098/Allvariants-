# I02 infrastructure preflight

Run from the repository root on the existing Debian 13 amd64 Codex computer.

```sh
bash scripts/preflight/check.sh
```

Use a non-root shell. Allow 3 GiB temporary disk, 4 GiB available memory and two logical CPUs. The test uses the Debian build of Chromium Headless Shell. The script checks its exact version against the host chromium-common package. The current host supplies Bash, apt, Debian signing keys, dpkg-deb, coreutils, findutils, xz, ldd, Python 3.13, Debian Chromium and DejaVu Sans. Package preparation requires HTTPS to deb.debian.org. The signed index and packages.sha256 guard the 22 temporary tool packages, including Chromium Headless Shell. An updated mirror version will fail the hash check. Review the new package metadata, licenses and hashes before updating that list. No package maintainer scripts run. Verify Chromium patch status on each host before expanding use.

## Test boundary

The outer process runs unprivileged QEMU under software emulation with its own seccomp sandbox, one virtual CPU, 3 GiB RAM, a wall deadline, serial output and a disposable initial RAM filesystem. There is no virtual NIC, disk, host share, Docker socket, SSH service or QEMU monitor. The guest receives selected system binaries and fixed test files. It has no project checkout or host provider credentials. Use only the built-in synthetic fixtures. Never feed arbitrary URLs, code or customer content to this diagnostic.

The guest supervisor installs an inet output chain with default drop before starting Chromium. Guest root runs the control listeners and verifies them before and after the browser test. Worker UID 10001 has one fixture exception for TCP 127.0.0.1 port 8080. Loopback here belongs exclusively to this disposable guest. Direct and redirected images target different forbidden ports. Separate kernel counters and listener histories distinguish actual blocking from an absent request or a dead destination. Host networking remains outside this guest.

The browser runs in a guest using instruction-based virtual time to accommodate software emulation. The external deadline uses the host clock. Treat guest timing as synthetic and measure all future run budgets outside this VM. The browser enters a dedicated cgroup with a 1 GiB memory ceiling, 128 tasks and one CPU of quota. The supervisor drops supplementary groups and privileges, applies no-new-privileges and checks a live renderer for capability removal, user/PID/network namespace separation and seccomp filtering. Cancellation writes cgroup.kill and requires SIGKILL plus an empty cgroup. Each rerun starts a fresh VM.

## Scope and alternatives

| Option                                         | Feasibility and decision                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Current Codex native worker or rootless Docker | UID mapping and sandbox failures recorded in context/PROGRESS.md. Docker lacks a cgroup driver. The managed environment change interface exposes repository, environment and network settings without a guest kernel or cgroup delegation switch.                                                                                                                                                                                                                                   |
| Local disposable guest                         | QEMU TCG can boot a separate Linux kernel here without KVM. It consumes existing compute and time. Use for deliberate security checks, keeping ordinary unit tests on the host.                                                                                                                                                                                                                                                                                                     |
| GitHub-hosted Actions                          | The private repository's manual I01 workflow is active. Billing, runner and permission APIs returned 403. The existing workflow runs I01 only. Before any hosted trial, verify included Linux minutes and a hard stop on overage in GitHub Billing and licensing. Keep workflow dispatch manual with contents read, pinned actions, no persisted credentials, no secrets, no checkout mounted into the guest and a timeout within the allowance. Revalidate controls on that image. |
| Existing private Linux machine                 | For a fallback, use a clean Debian 13 amd64 VM with the above resources, install the listed host packages through signed Debian repositories, copy only this directory and run the same command. Prefer a disposable machine over a persistent self-hosted CI runner with repository access.                                                                                                                                                                                        |
| Managed browsers or remote workers             | No approved zero-cost account or independently testable egress and process-control contract was established. A browser context alone cannot enforce these controls.                                                                                                                                                                                                                                                                                                                 |

## Production boundary

This is a development fixture topology for AV-A03, AV-N01 and AV-N04. Production requires a separately reviewed, patched, disposable worker per trust boundary, a control plane outside the worker, scoped job credentials, and a mandatory egress gateway. Production loopback and internal addresses must be denied. Validate DNS and actual peers on every connection, including redirects and background paths. Block unsupported protocols. Prove scope expiry and revocation, action restrictions, atomic shared budgets, cancellation, redacted evidence and cleanup on the actual target platform. A guest smoke test does not establish these application guarantees or provider compatibility. See P07/P08, P16/P21, P27 §2, P28 and P31/P32.

## Reproduction and review

On a fresh existing Debian 13 amd64 VM with an administrator, prepare the **host** once with the following commands. Run the check as the ordinary user. Internet access is needed during package preparation only. The guest has no Internet route.

```sh
sudo apt-get update
sudo apt-get install --no-install-recommends bash coreutils findutils gawk xz-utils libc-bin ca-certificates debian-archive-keyring chromium chromium-sandbox python3.13 fonts-dejavu-core gsettings-desktop-schemas libnss3 libedit2 libjansson4 libnftnl11 libmnl0
bash scripts/preflight/check.sh
```

This fallback command targets Debian hosts with the same shared libraries as the tested Codex computer. Check the signed Debian repository for any shared library reported missing by the loader. On the current computer only the last command is needed. Use a fresh checkout and execute a reviewed revision. Keep this slower test opt-in. It runs a single guest with a 480-second host deadline, and the inner probe allows 300 bounded polls. A truncated log, assertion failure, missing success marker or timeout fails verification. Record the host package versions, image and probe hashes, filtered output, result and commit. The generated archive includes local file metadata, so its digest can vary by build.

The guest firewall is administered by the guest supervisor, independently of unprivileged Chromium. The root exception is restricted by the absence of external interfaces. The root listener is a test instrument with fixed content. A guest kernel compromise invalidates guest telemetry. The outer VM boundary and absence of physical or virtual uplinks limit exposure. Production requires enforcement outside the untrusted worker and independent logging.

Tool packages are used locally from Debian main. Key tools include QEMU (GPL-2.0 and component-specific terms), Linux (GPL-2.0), BusyBox (GPL-2.0), GNU cpio (GPL-3.0 or later), nftables (GPL-2.0) and SeaBIOS (LGPL-3.0). Component copyright files are present in the extracted packages under usr/share/doc. Keep generated binaries and system images out of Git.

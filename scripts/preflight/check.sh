#!/bin/bash
# Synthetic Linux guest only. All downloads and build products are temporary.
set -euo pipefail
umask 077
[[ $(id -u) != 0 && $(uname -m) == x86_64 ]]
cd "$(dirname "$0")"
exec 9<.
flock -n -E 75 9
if [[ $# == 0 ]]; then
    work=$(mktemp -d /tmp/av-preflight.XXXXXXXX)
else
    [[ $# == 2 && ( $1 == fixture || $1 == website || $1 == website-fixed ) && $2 =~ ^/tmp/av-preflight\.[a-zA-Z0-9]+$ ]]
    work=$2
    mkdir -m 700 "$work"
fi
trap 'rm -rf -- "$work"' EXIT
cp init rules probe.py website.html build.sh run.sh packages.sha256 isolation.sha256 "$work/"
cd "$work"
sha256sum --strict --check isolation.sha256
mkdir -p lists/partial cache/archives/partial tools empty
echo 'deb [signed-by=/usr/share/keyrings/debian-archive-keyring.gpg] https://deb.debian.org/debian trixie main' > sources.list
cat > apt.conf <<APT
Dir::Etc::parts "$PWD/empty";
Dir::Etc::main "/dev/null";
Dir::Etc::sourcelist "$PWD/sources.list";
Dir::Etc::sourceparts "$PWD/empty";
Dir::State::lists "$PWD/lists";
Dir::Cache "$PWD/cache";
Acquire::Languages "none";
APT
export APT_CONFIG=$PWD/apt.conf
timeout --foreground -k 5 75 /usr/bin/apt-get update --error-on=any
mapfile -t packages < <(awk '{split($2,a,"_"); print a[1]}' packages.sha256)
timeout --foreground -k 5 180 /usr/bin/apt-get download "${packages[@]}"
unset https_proxy http_proxy HTTPS_PROXY HTTP_PROXY SSL_CERT_FILE APT_CONFIG
sha256sum --check packages.sha256
while read -r hash file; do dpkg-deb -x "$file" tools; done < packages.sha256
dpkg-query -W chromium chromium-common chromium-sandbox python3.13
sha256sum tools/usr/lib/chromium/chromium-headless-shell
test "$(dpkg-query -W -f='${Version}' chromium-common)" = "$(dpkg-deb -f chromium-headless-shell_*.deb Version)"
timeout --foreground -k 5 75 bash build.sh
sha256sum base.cpio init rules probe.py run.sh website.html
bash run.sh "${1:-}" | tee serial.log
grep -qx 'PREFLIGHT PASS' < <(tr -d '\r' < serial.log)

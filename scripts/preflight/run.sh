set -euo pipefail
export LD_LIBRARY_PATH=$PWD/tools/usr/lib/x86_64-linux-gnu
mv base.cpio guest.cpio
printf '%s\n' init rules probe.py website.html | tools/usr/bin/cpio --quiet -o -H newc --owner=0:0 >> guest.cpio
mode=
case ${1:-} in
 fixture) mode=avfixture=1 ;;
 website) mode="avfixture=1 avwebsite=1" ;;
 website-fixed) mode="avfixture=1 avwebsite=1 avfixed=1" ;;
esac
timeout --foreground -k 5 480 tools/usr/bin/qemu-system-x86_64 \
    -no-user-config -nodefaults -machine pc,accel=tcg -cpu max -m 3072 -smp 1 -icount shift=2,sleep=off \
    -nic none -display none -monitor none -serial stdio -no-reboot \
    -L tools/usr/share/qemu -bios tools/usr/share/seabios/bios-256k.bin \
    -kernel tools/boot/vmlinuz-* -initrd guest.cpio -append "console=ttyS0 quiet panic=1 $mode" \
    -sandbox on,obsolete=deny,elevateprivileges=deny,spawn=deny,resourcecontrol=deny < /dev/null

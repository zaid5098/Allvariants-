set -euo pipefail
export LD_LIBRARY_PATH=$PWD/tools/usr/lib/x86_64-linux-gnu
[[ ! -e root && $PWD == /tmp/av-preflight.* ]]
mkdir -p root/{bin,proc,dev,sys,tmp,etc,run,lib,usr/lib,usr/bin}
cp tools/usr/bin/busybox root/bin/
ln -sf busybox root/bin/sh
cp tools/usr/sbin/nft root/bin/
cp -rL /usr/lib/python3.13 root/usr/lib/
mkdir -p root/usr/lib/chromium
cp -L /usr/lib/chromium/{chrome-sandbox,icudtl.dat,*.pak,*.bin,*.so,*.so.1} root/usr/lib/chromium/
cp -rL /usr/lib/chromium/locales root/usr/lib/chromium/
cp tools/usr/lib/chromium/* root/usr/lib/chromium/
cp /usr/bin/python3.13 root/usr/bin/
cp -L --parents /usr/share/glib-2.0/schemas/gschemas.compiled root/
cp -L /usr/lib/x86_64-linux-gnu/lib{softokn3,freeblpriv3,nssckbi,nssdbm3}.so root/lib/
# Collect only the system runtime libraries needed by the guest binaries.
for lib in $(ldd tools/usr/lib/chromium/chromium-headless-shell /usr/lib/chromium/lib*.so* /usr/bin/python3.13 /usr/lib/python3.13/lib-dynload/*.so tools/usr/sbin/nft 2>ldd.log | awk '/ => \//{print $3} /^\s*\/.* \(0x/{print $1}' | sort -u); do
 if [[ "$lib" = "$PWD"/tools/* ]]; then cp -L "$lib" root/lib/; else cp -L --parents "$lib" root/; fi
done
cp -L --parents /lib64/ld-linux-x86-64.so.2 /usr/share/fonts/truetype/dejavu/DejaVuSans.ttf root/
echo '<fontconfig><dir>/usr/share/fonts</dir><cachedir>/tmp/fonts</cachedir></fontconfig>' > root/etc/fonts.conf
echo 'root:x:0:0:root:/root:/bin/sh
worker:x:10001:10001:worker:/tmp:/bin/sh' > root/etc/passwd
echo '127.0.0.1 localhost' > root/etc/hosts
for mod in libcrc32c nfnetlink nf_tables nft_quota; do xzcat "$(find tools -name "$mod.ko.xz" -print -quit)" > "root/$mod.ko"; done
chmod -R a+rX,go-w root
# Record a reproducible runtime identity across separately started guests.
# File contents, permissions and link targets are still part of the archive.
find root -exec touch -h -d @0 {} +
(
    cd root
    find . -print0 | LC_ALL=C sort -z | ../tools/usr/bin/cpio --quiet --reproducible --null -o -H newc --owner=0:0 > ../base.cpio
)

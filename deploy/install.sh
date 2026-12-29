#!/bin/sh
# 仅用于全新 Linux 主机，不接管已有面板。
set -eu
cd "$(dirname "$0")"
fail() { echo "$1" >&2; exit 1; }
[ "$(id -u)" = 0 ] || fail "请以 root 运行安装程序"
[ -d /run/systemd/system ] || fail "需要运行 systemd 的 Linux 主机"
case "$(uname -m)" in
    x86_64) arch=amd64 ;;
    aarch64|arm64) arch=arm64 ;;
    *) fail "不支持此 CPU 架构" ;;
esac
[ "$arch" = "$(cat ARCH)" ] || fail "请下载 $arch 版本"
for tool in systemctl ss curl; do
    command -v "$tool" >/dev/null || fail "缺少 $tool"
done
for path in /opt/ace /usr/local/bin/acepanel /etc/systemd/system/acepanel.service; do
    if [ -e "$path" ] || [ -L "$path" ]; then fail "已存在 $path，停止安装"; fi
done
if command -v acepanel >/dev/null || systemctl cat acepanel.service >/dev/null 2>&1; then
    fail "已安装面板，停止安装"
fi
listeners=$(ss -H -ltn 'sport = :12333')
[ -z "$listeners" ] || fail "端口 12333 已被占用"
install -d /opt/ace/panel/storage/logs /opt/ace/sites /opt/ace/projects /opt/ace/backup /usr/local/bin
install -m 755 ace cli /opt/ace/panel/
install -m 644 LICENSE /opt/ace/panel/
install -m 600 config.example.yml /opt/ace/panel/storage/config.yml
/opt/ace/panel/cli init --standalone
ln -s /opt/ace/panel/cli /usr/local/bin/acepanel
install -m 644 acepanel.service /etc/systemd/system/acepanel.service
systemctl daemon-reload
systemctl enable --now acepanel.service
curl --retry 10 --retry-connrefused --retry-delay 1 --max-time 5 -kfSs https://127.0.0.1:12333/robots.txt -o /dev/null
/usr/local/bin/acepanel info --local

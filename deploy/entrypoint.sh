#!/bin/sh
set -eu
cd /opt/ace
mkdir -p panel/storage/logs sites projects backup
cd panel
if [ ! -f storage/.serein-ready ]; then
    if [ -e storage/config.yml ] || [ -e storage/panel.db ]; then
        echo "Existing or incomplete installation detected. Check the data volume before starting." >&2
        exit 1
    fi
    install -m 600 /usr/share/serein/config.example.yml storage/config.yml
    acepanel init --standalone
    touch storage/.serein-ready
fi
for file in config.yml panel.db cert.pem cert.key; do
    test -s "storage/$file" || { echo "Missing storage/$file" >&2; exit 1; }
done
# 旧版数据卷已保存监听端口，只迁移原默认值。
if grep -Eq '^[[:space:]]+port: 8888$' storage/config.yml; then
    sed -i -E '/^http:/,/^[^[:space:]]/s/^([[:space:]]+)port: 8888$/\1port: 12333/' storage/config.yml
fi
exec /usr/local/bin/ace

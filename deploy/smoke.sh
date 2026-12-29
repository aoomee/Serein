#!/bin/bash
set -euo pipefail
# 只在一次性 CI 主机上运行，避免将首次登录凭据打印到日志。
[[ "${GITHUB_ACTIONS:-}" == true && -n "${GITHUB_RUN_ID:-}" ]] || exit 1
export COMPOSE_PROJECT_NAME=serein-smoke-${GITHUB_RUN_ID}
port=12333
check_login() {
    local url=$1 cookies
    cookies=$(mktemp)
    echo "Checking HTTPS entrance and panel API"
    [[ "$url" =~ ^https://127\.0\.0\.1:${port}/[A-Za-z0-9]+$ ]]
    curl -kfsSL --compressed -c "$cookies" -b "$cookies" "$url" -o /tmp/panel-login.html
    grep -q 'id="app"' /tmp/panel-login.html
    curl -kfsS -b "$cookies" "https://127.0.0.1:${port}/api/home/panel" | jq -e '.data.name == "Serein"' >/dev/null
    rm -f "$cookies" /tmp/panel-login.html
}

if [[ "$1" == native ]]; then
    url=$(sudo ./install.sh | tail -1) || {
        sudo journalctl --no-pager -u acepanel -n 30
        exit 1
    }
    check_login "$url"
    sudo systemctl stop acepanel
    exit
fi

port=$(docker compose config --format json | jq -er '.services.panel.ports[0].published')
trap 'docker compose down -v' EXIT
trap 'docker compose logs --tail=20' ERR
docker compose up -d --wait --wait-timeout 100 --pull never
url=$(docker compose exec -T panel acepanel info --local | tail -1)
check_login "$url"
# 用旧版默认配置验证升级后的端口和入口路径。
docker compose exec -T panel sed -i 's/port: 12333$/port: 8888/' /opt/ace/panel/storage/config.yml
docker compose up -d --force-recreate --wait --wait-timeout 100 --pull never
[[ "$(docker compose exec -T panel acepanel info --local | tail -1)" == "$url" ]]
check_login "$url"

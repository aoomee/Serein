# Serein

简洁的 Linux 服务器管理面板，支持网站、数据库、容器和证书管理。无推广、无赞助入口。

[下载最新版本](https://github.com/aoomee/Serein/releases/latest) · [English](README_EN.md) · [BSD-3-Clause](LICENSE)

## Dockge 部署

1. 在 Dockge 新建堆栈 `serein`，把 [Compose 配置](https://raw.githubusercontent.com/aoomee/Serein/main/compose.dockge.yaml) 完整粘贴到编辑器。
2. 点击部署。Dockge 会直接拉取公开镜像 [ghcr.io/aoomee/serein:latest](https://github.com/aoomee/Serein/pkgs/container/serein)，自动选择 AMD64 或 ARM64，无需登录或本地构建。
3. 服务健康后，打开 `panel` 容器的终端，执行 `acepanel info --local`。保存用户名、首次显示的密码和带随机路径的完整 HTTPS 地址。

默认只监听服务器本机的 `12333` 端口。远程访问时，在自己的电脑上运行以下命令并保持连接，然后打开上一步的完整地址。面板初始使用自签名证书。

```sh
ssh -N -L 12333:127.0.0.1:12333 用户名@服务器
```

**局域网直连**　部署前在 Dockge 的 `.env` 填写服务器的实际内网地址，例如 `PANEL_BIND_IP=192.168.1.20`。访问时只把地址中的 `127.0.0.1` 换成该 IP，保留端口和入口路径。

**数据和更新**　数据保存在命名卷 `data`，挂载到 `/opt/ace`。升级前先备份，保留原堆栈名、`.env` 和数据卷。使用旧默认端口的堆栈需把端口映射改为 `12333:12333`，保留原绑定 IP，再拉取新镜像并重新部署。容器会同步更新旧默认端口，登录路径不变。若需固定版本，将 `:latest` 换成发布标签，例如 `:v3.4.2-serein.6`。

<details>
<summary>Docker Compose 命令行</summary>

```sh
mkdir -p serein && cd serein
curl -fsSL https://raw.githubusercontent.com/aoomee/Serein/main/compose.dockge.yaml -o compose.yaml
docker compose pull
docker compose up -d --wait
docker compose exec panel acepanel info --local
```

如需重置用户名和密码，执行 `docker compose exec panel acepanel info --local -f`。

</details>

<details>
<summary>离线导入预构建镜像</summary>

已有离线部署请在 `.env` 中设置 `COMPOSE_PROJECT_NAME` 为原项目名（旧版默认为 `sereinpanel`），以便复用原数据卷。

从[发布页](https://github.com/aoomee/Serein/releases/latest)下载同一版本的 `compose.yaml` 和对应架构的 Docker 压缩包放在同一目录。ARM64 请将下方的 `amd64` 换为 `arm64`。

```sh
docker load -i serein-docker-amd64.tar.gz
docker compose up -d --pull never --wait
docker compose exec panel acepanel info --local
```

</details>

<details>
<summary>管理整台服务器 · 原生 Linux 安装</summary>

Docker 版只管理容器内环境。需要管理宿主机服务和防火墙时，请在全新、运行 systemd 的 Linux 主机安装原生版。需要 curl 和 ss，安装目录为 `/opt/ace`。

```sh
mkdir serein && cd serein
tar -xzf ../serein-linux-amd64.tar.gz
sudo ./install.sh
```

原生版监听所有网卡的 12333 端口，不自动开放防火墙。请先限制入站访问，使用上面的 SSH 隧道连接。通过 `sudo acepanel info --local` 查看入口。

</details>

基于 [AcePanel](https://github.com/acepanel/panel)。请使用本仓库发布包，面板内置更新会覆盖此分支。

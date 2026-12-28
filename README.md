# SereinPanel · 清霁面板

简洁的 Linux 服务器管理面板，支持网站、数据库、容器和证书管理。无推广、无赞助入口。

[下载最新版本](https://github.com/aoomee/SereinPanel/releases/latest) · [English](README_EN.md) · [BSD-3-Clause](LICENSE)

## Docker 试用

从发布页下载 `compose.yaml` 和对应架构的离线镜像，放在同一目录。以下以 AMD64 为例，ARM64 请将文件名中的 `amd64` 换成 `arm64`。

```sh
docker load -i sereinpanel-docker-amd64.tar.gz
docker compose up -d --wait
docker compose exec panel acepanel info --local
```

打开命令输出的完整 HTTPS 地址。首次使用自签名证书，密码仅首次显示。远程试用请先在本机运行 `ssh -N -L 8888:127.0.0.1:8888 用户名@服务器`，保持连接。

<details>
<summary>直接拉取私有镜像</summary>

使用有读取权限的 GitHub 账号和具备 `read:packages` 权限的令牌登录。下载 [compose.yaml](compose.yaml) 后运行以下命令。

```sh
docker login ghcr.io
docker compose pull
docker compose up -d --wait
docker compose exec panel acepanel info --local
```

镜像为 `ghcr.io/aoomee/sereinpanel:latest`。仅绑定本机 8888 端口，数据保存在 Docker 卷中。丢失密码可执行 `docker compose exec panel acepanel info --local -f` 重置用户名和密码。

</details>

<details>
<summary>管理整台服务器 · 原生 Linux 安装</summary>

Docker 版只管理容器内环境。需要管理宿主机服务和防火墙时，请在全新、运行 systemd 的 Linux 主机安装原生版。需要 curl 和 ss，安装目录为 `/opt/ace`。

```sh
mkdir sereinpanel && cd sereinpanel
tar -xzf ../sereinpanel-linux-amd64.tar.gz
sudo ./install.sh
```

原生版监听所有网卡的 8888 端口，不自动开放防火墙。请先限制入站访问，使用上面的 SSH 隧道连接。通过 `sudo acepanel info --local` 查看入口。

</details>

基于 [AcePanel](https://github.com/acepanel/panel)。请使用本仓库发布包，面板内置更新会覆盖此分支。

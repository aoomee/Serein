<div align="center">
  <p>
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/header-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset=".github/assets/header-light.svg" />
      <img src=".github/assets/header-light.svg" alt="Serein" width="172" height="52" />
    </picture>
  </p>
  <p>简洁纯粹的 Linux 服务器管理面板 · 无广告、无赞助入口</p>

  <p>
    <a href="https://github.com/aoomee/Serein/releases/latest"><img src="https://img.shields.io/github/v/release/aoomee/Serein?style=flat-square&label=Release&color=345de3" alt="Latest Release" /></a>
    <a href="https://github.com/aoomee/Serein/pkgs/container/serein"><img src="https://img.shields.io/badge/GHCR-serein-345de3?style=flat-square&logo=docker&logoColor=white" alt="GHCR Image" /></a>
    <img src="https://img.shields.io/badge/Arch-amd64%20%7C%20arm64-475569?style=flat-square" alt="Arch amd64 | arm64" />
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-BSD--3--Clause-475569?style=flat-square" alt="BSD-3-Clause License" /></a>
  </p>

  <p>
    <strong>简体中文</strong> ·
    <a href="README_EN.md">English</a> ·
    <a href="https://github.com/aoomee/Serein/releases/latest">发布下载</a> ·
    <a href="https://github.com/aoomee/Serein/pkgs/container/serein">容器镜像</a>
  </p>
</div>

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/preview-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset=".github/assets/preview-light.png" />
    <img src=".github/assets/preview-light.png" alt="Serein 界面预览" width="100%" />
  </picture>
</div>

## 特性

<table>
  <tr>
    <td width="50%">
      <strong>纯净无扰</strong><br />
      移除全部广告、赞助入口、推广链接与冗余页脚，界面克制对称，支持浅色与深色模式。
    </td>
    <td width="50%">
      <strong>开箱即用</strong><br />
      公开多架构镜像（AMD64 / ARM64），Dockge 免登录直接拉取，无需本地编译。
    </td>
  </tr>
  <tr>
    <td width="50%">
      <strong>默认安全</strong><br />
      首次启动自动生成随机登录入口与自签名 HTTPS 证书，默认仅监听本机 <code>12333</code> 端口。
    </td>
    <td width="50%">
      <strong>能力完整</strong><br />
      覆盖网站、数据库、Docker 容器、SSL 证书、文件、终端、计划任务与实时监控。
    </td>
  </tr>
</table>

## 快速部署（Dockge）

1. 在 Dockge 新建堆栈 `serein`，粘贴以下配置（同步自 [compose.dockge.yaml](https://raw.githubusercontent.com/aoomee/Serein/main/compose.dockge.yaml)）：

```yaml
services:
  panel:
    image: ghcr.io/aoomee/serein:latest
    restart: unless-stopped
    ports:
      - "${PANEL_BIND_IP:-127.0.0.1}:12333:12333"
    volumes:
      - data:/opt/ace
    stop_grace_period: 40s
    security_opt:
      - no-new-privileges:true

volumes:
  data:
```

2. 点击部署，等待容器进入健康状态。
3. 打开 `panel` 容器终端，执行以下命令获取用户名、首次显示的密码与完整 HTTPS 登录地址：

```sh
acepanel info --local
```

### 访问与维护

<table>
  <thead>
    <tr>
      <th width="16%" align="left">场景</th>
      <th align="left">说明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>SSH 隧道</strong></td>
      <td>默认仅绑定 <code>127.0.0.1:12333</code>，本地执行 <code>ssh -N -L 12333:127.0.0.1:12333 用户名@服务器</code> 后打开完整 HTTPS 地址。</td>
    </tr>
    <tr>
      <td><strong>局域网</strong></td>
      <td>在 Dockge 的 <code>.env</code> 中设置 <code>PANEL_BIND_IP=服务器内网IP</code>，访问时仅替换地址中的 <code>127.0.0.1</code>。</td>
    </tr>
    <tr>
      <td><strong>版本升级</strong></td>
      <td>数据保存在命名卷 <code>data</code>（<code>/opt/ace</code>）。升级前请备份并保留堆栈名与数据卷；固定版本可将 <code>:latest</code> 改为发布标签（如 <code>:v3.4.2-serein.6</code>）。</td>
    </tr>
    <tr>
      <td><strong>端口迁移</strong></td>
      <td>使用旧版 <code>8888</code> 端口的堆栈将映射改为 <code>12333:12333</code> 后拉取重建即可，容器会自动迁移默认端口并保留原登录路径。</td>
    </tr>
  </tbody>
</table>

## 更多部署方式

<details>
<summary><strong>Docker Compose 命令行</strong></summary>

```sh
mkdir -p serein && cd serein
curl -fsSL https://raw.githubusercontent.com/aoomee/Serein/main/compose.dockge.yaml -o compose.yaml
docker compose pull
docker compose up -d --wait
docker compose exec panel acepanel info --local
```

如需重置用户名与密码，执行 `docker compose exec panel acepanel info --local -f`。

</details>

<details>
<summary><strong>离线导入预构建镜像</strong></summary>

从 [发布页](https://github.com/aoomee/Serein/releases/latest) 下载同一版本的 `compose.yaml` 与对应架构的 Docker 压缩包放在同一目录（ARM64 将 `amd64` 换为 `arm64`）。已有旧离线部署请在 `.env` 设置 `COMPOSE_PROJECT_NAME` 为原项目名（旧版默认为 `sereinpanel`）以复用数据卷。

```sh
docker load -i serein-docker-amd64.tar.gz
docker compose up -d --pull never --wait
docker compose exec panel acepanel info --local
```

</details>

<details>
<summary><strong>原生 Linux 安装（管理整台宿主机）</strong></summary>

Docker 版仅管理容器内环境。如需管理宿主机服务与防火墙，请在全新且运行 systemd 的 Linux 主机安装原生版（依赖 `curl`、`ss`，安装目录 `/opt/ace`）：

```sh
mkdir serein && cd serein
tar -xzf ../serein-linux-amd64.tar.gz
sudo ./install.sh
```

原生版监听所有网卡的 `12333` 端口且不自动修改防火墙，请先限制入站访问并优先通过 SSH 隧道连接。使用 `sudo acepanel info --local` 查看入口。

</details>

---

<div align="center">
  <sub>基于 <a href="https://github.com/acepanel/panel">AcePanel</a> 构建 · 遵循 <a href="LICENSE">BSD-3-Clause</a> 协议 · 请通过本仓库更新（内置更新会覆盖此分支）</sub>
</div>

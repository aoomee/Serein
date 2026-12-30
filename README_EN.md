<div align="center">
  <p>
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/header-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset=".github/assets/header-light.svg" />
      <img src=".github/assets/header-light.svg" alt="Serein" width="172" height="52" />
    </picture>
  </p>
  <p>Minimal, ad-free Linux server management panel for AMD64 and ARM64</p>

  <p>
    <a href="https://github.com/aoomee/Serein/releases/latest"><img src="https://img.shields.io/github/v/release/aoomee/Serein?style=flat-square&label=Release&color=345de3" alt="Latest Release" /></a>
    <a href="https://github.com/aoomee/Serein/pkgs/container/serein"><img src="https://img.shields.io/badge/GHCR-serein-345de3?style=flat-square&logo=docker&logoColor=white" alt="GHCR Image" /></a>
    <img src="https://img.shields.io/badge/Arch-amd64%20%7C%20arm64-475569?style=flat-square" alt="Arch amd64 | arm64" />
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-BSD--3--Clause-475569?style=flat-square" alt="BSD-3-Clause License" /></a>
  </p>

  <p>
    <a href="README.md">简体中文</a> ·
    <strong>English</strong> ·
    <a href="https://github.com/aoomee/Serein/releases/latest">Releases</a> ·
    <a href="https://github.com/aoomee/Serein/pkgs/container/serein">Container Image</a>
  </p>
</div>

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/preview-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset=".github/assets/preview-light.png" />
    <img src=".github/assets/preview-light.png" alt="Serein Dashboard Preview" width="100%" />
  </picture>
</div>

## Highlights

<table>
  <tr>
    <td width="50%">
      <strong>Distraction-Free</strong><br />
      All promotional links, sponsor entries, and footer banners are removed. Clean, balanced light and dark UI.
    </td>
    <td width="50%">
      <strong>Ready to Pull</strong><br />
      Public multi-arch image (AMD64 / ARM64) on GHCR — deploy directly in Dockge with no login or local build.
    </td>
  </tr>
  <tr>
    <td width="50%">
      <strong>Secure Defaults</strong><br />
      Generates a random login path and self-signed HTTPS certificate on first boot, bound to <code>127.0.0.1:12333</code> by default.
    </td>
    <td width="50%">
      <strong>Full Stack Control</strong><br />
      Manage websites, databases, Docker containers, SSL certificates, files, terminal, cron jobs, and live telemetry.
    </td>
  </tr>
</table>

## Quick Start (Dockge)

1. Create a stack named `serein` in Dockge and paste the configuration below (synced with [compose.dockge.yaml](https://raw.githubusercontent.com/aoomee/Serein/main/compose.dockge.yaml)):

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

2. Deploy and wait until the container reports healthy.
3. Open the `panel` container terminal and run the command below to retrieve the initial password and full HTTPS login URL:

```sh
acepanel info --local
```

### Access & Maintenance

<table>
  <thead>
    <tr>
      <th width="16%" align="left">Topic</th>
      <th align="left">Details</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>SSH Tunnel</strong></td>
      <td>Loopback-only by default (<code>127.0.0.1:12333</code>). Run <code>ssh -N -L 12333:127.0.0.1:12333 user@server</code> locally, then open the full HTTPS URL.</td>
    </tr>
    <tr>
      <td><strong>LAN Access</strong></td>
      <td>Set <code>PANEL_BIND_IP=&lt;server-lan-ip&gt;</code> in Dockge's <code>.env</code> and replace only <code>127.0.0.1</code> in the URL.</td>
    </tr>
    <tr>
      <td><strong>Updates</strong></td>
      <td>Data persists in the <code>data</code> volume (<code>/opt/ace</code>). Back up before updating and keep the stack name and volume. Pin a version by replacing <code>:latest</code> with a release tag (e.g. <code>:v3.4.2-serein.6</code>).</td>
    </tr>
    <tr>
      <td><strong>Migration</strong></td>
      <td>Stacks using the old <code>8888</code> default only need <code>12333:12333</code> in Compose before pulling and redeploying; the entrypoint migrates the default port while keeping the login path.</td>
    </tr>
  </tbody>
</table>

## Other Installation Methods

<details>
<summary><strong>Docker Compose CLI</strong></summary>

```sh
mkdir -p serein && cd serein
curl -fsSL https://raw.githubusercontent.com/aoomee/Serein/main/compose.dockge.yaml -o compose.yaml
docker compose pull
docker compose up -d --wait
docker compose exec panel acepanel info --local
```

Reset credentials with `docker compose exec panel acepanel info --local -f`.

</details>

<details>
<summary><strong>Offline Prebuilt Archive</strong></summary>

Download `compose.yaml` and the matching Docker archive from the [same release](https://github.com/aoomee/Serein/releases/latest) (`arm64` for ARM64). When upgrading an earlier offline install, set `COMPOSE_PROJECT_NAME` in `.env` to the original project name (previously `sereinpanel`) to reuse the volume.

```sh
docker load -i serein-docker-amd64.tar.gz
docker compose up -d --pull never --wait
docker compose exec panel acepanel info --local
```

</details>

<details>
<summary><strong>Native Linux Install (Host Management)</strong></summary>

The container manages its own environment. To manage host services and firewall rules, extract the matching Linux archive on a fresh systemd host with `curl` and `ss`, then install to `/opt/ace`:

```sh
mkdir serein && cd serein
tar -xzf ../serein-linux-amd64.tar.gz
sudo ./install.sh
```

The native service listens on all interfaces on port `12333` without modifying firewall rules. Restrict inbound access before installing and use `sudo acepanel info --local` to view the entrance URL.

</details>

<details>
<summary><strong>Build from Source</strong></summary>

Requires Linux with Go, Node.js 26, and pnpm (see [go.mod](go.mod) and [web/package.json](web/package.json)):

```sh
(
  cd web &&
  cp -n .env.production .env &&
  cp -n config/proxy-config.example.ts config/proxy-config.ts &&
  pnpm install --frozen-lockfile &&
  pnpm build
) &&
go build -o ace ./cmd/ace &&
go build -o cli ./cmd/cli
```

Produces the panel binary (`ace`) and CLI (`cli`) without installing or starting services.

</details>

---

<div align="center">
  <sub>Forked from <a href="https://github.com/acepanel/panel">AcePanel</a> · Licensed under <a href="LICENSE">BSD-3-Clause</a> · Update via this repository (the built-in updater replaces this fork)</sub>
</div>

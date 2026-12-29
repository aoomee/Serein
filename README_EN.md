# SereinPanel

English · [简体中文](README.md)

SereinPanel is an independent fork of [AcePanel](https://github.com/acepanel/panel) for managing websites, databases, containers, certificates and scheduled tasks on Linux (amd64 and arm64).

The panel, CLI and default website templates omit promotional content. The original command names, configuration paths and Go module path are preserved for compatibility.

## Dockge and Docker Compose

Create a stack named `sereinpanel` in Dockge, paste the [Compose file](https://raw.githubusercontent.com/aoomee/SereinPanel/main/compose.dockge.yaml) and deploy. The build downloads and verifies the public Linux release for your architecture. No GitHub login is needed. Once healthy, run `acepanel info --local` in the `panel` container terminal.

For a command-line deployment, run these commands instead.

```sh
mkdir -p sereinpanel && cd sereinpanel
curl -fsSL https://raw.githubusercontent.com/aoomee/SereinPanel/main/compose.dockge.yaml -o compose.yaml
docker compose up -d --build --wait
docker compose exec panel acepanel info --local
```

Save the first password and the full HTTPS URL, including its random path. The initial certificate is self-signed. The port binds to loopback by default. On your computer, keep `ssh -N -L 8888:127.0.0.1:8888 user@server` running to open the URL. For LAN access, set `PANEL_BIND_IP` to the server's LAN address in Dockge's `.env` and replace only the host in the URL.

The container only manages its own environment. Back up the `data` volume mounted at `/opt/ace` before changing `VERSION` to a new release tag. Rebuild and redeploy under the same stack name without deleting the volume.

For offline deployment, download `compose.yaml` and the matching Docker archive from the [same release](https://github.com/aoomee/SereinPanel/releases/latest). Run `docker load -i sereinpanel-docker-amd64.tar.gz` (use `arm64` on ARM64), then `docker compose up -d --pull never --wait` and `docker compose exec panel acepanel info --local`.

## Native installation

To manage host services, extract the matching Linux archive on a fresh systemd host with curl and ss, then run `sudo ./install.sh`. Restrict inbound access to port 8888 before installing. The native service listens on all interfaces and leaves firewall rules unchanged.

## Build from source

Use Linux with Go, Node.js 26 and pnpm. See [go.mod](go.mod) and [web/package.json](web/package.json) for the Go and pnpm versions. Run these commands from the repository root to build the frontend and embed it in the panel.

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

The build produces the panel executable (`ace`) and its command-line tool (`cli`). It does not install or start services.

## Updates

Automatic updates are off by default for new installations. Existing installations keep their settings, so check **Auto Update** in the panel. The built-in updater and upstream installer replace this fork with upstream AcePanel. To keep the changes, track upstream security fixes, merge them into this fork and rebuild.

## License

This fork retains the original copyright notice and disclaimer under the [BSD 3-Clause license](LICENSE).

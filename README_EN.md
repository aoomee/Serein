# SereinPanel

English · [简体中文](README.md)

SereinPanel is an independent fork of [AcePanel](https://github.com/acepanel/panel) for managing websites, databases, containers, certificates and scheduled tasks on Linux (amd64 and arm64).

The panel, CLI and default website templates omit promotional content. The original command names, configuration paths and Go module path are preserved for compatibility.

## Try Docker

Download `compose.yaml` and the matching offline image from the [latest release](https://github.com/aoomee/SereinPanel/releases/latest). Use `arm64` instead of `amd64` on ARM64.

```sh
docker load -i sereinpanel-docker-amd64.tar.gz
docker compose up -d --wait
docker compose exec panel acepanel info --local
```

Open the full HTTPS URL printed by the command. The certificate is self-signed and the password is displayed once. For a remote server, keep `ssh -N -L 8888:127.0.0.1:8888 user@server` running locally. The container manages its own environment and stores its data in a named volume.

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

# SereinPanel

English · [简体中文](README_ZH.md)

SereinPanel is an independent fork of [AcePanel](https://github.com/acepanel/panel) for managing websites, databases, containers, certificates and scheduled tasks on Linux (amd64 and arm64).

The panel, CLI and default website templates omit promotional content. The original command names, configuration paths and Go module path are preserved for compatibility.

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

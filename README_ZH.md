# SereinPanel · 清霁面板

[English](README.md) · 简体中文

清霁面板是基于 [AcePanel](https://github.com/acepanel/panel) 的独立分支，用于管理 Linux 服务器上的网站、数据库、容器、证书和定时任务。支持 amd64 和 arm64。

面板界面、命令行和默认网站模板已去除推广内容。为兼容原有部署，保留了 AcePanel 的命令名、配置路径和 Go 模块名。

## 从源码构建

在 Linux 上安装 Go、Node.js 26 和 pnpm。Go 和 pnpm 的具体版本分别见 [go.mod](go.mod) 和 [web/package.json](web/package.json)。在仓库根目录运行以下命令，先构建前端，再将静态资源嵌入面板。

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

生成的 `ace` 和 `cli` 分别是面板主程序和命令行工具。构建过程不会安装或启动服务。

## 更新

新安装默认关闭自动升级。已有安装会保留原设置，请检查面板设置里的「自动更新」。面板内置升级和上游安装脚本会安装 AcePanel 原版，覆盖此分支的改动。要保留清霁面板，请关注上游安全修复，合并到本分支后重新构建。

## 许可

本项目沿用 [BSD 3-Clause 许可证](LICENSE)，保留原作者的版权声明和免责声明。

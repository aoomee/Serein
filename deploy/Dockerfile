FROM debian:trixie-slim AS runtime
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates curl iproute2 procps tar unzip xz-utils \
    && rm -rf /var/lib/apt/lists/*
COPY --chmod=755 entrypoint.sh /usr/local/bin/entrypoint
WORKDIR /opt/ace
EXPOSE 12333
HEALTHCHECK --interval=15s --start-period=30s --start-interval=2s --timeout=5s \
    CMD curl -kfsS https://127.0.0.1:12333/robots.txt || exit 1
ENTRYPOINT ["/usr/local/bin/entrypoint"]

# Dockge 仅需公开发布包，无需登录镜像仓库或编译源码。
FROM runtime AS dockge
ARG TARGETARCH
ARG VERSION
RUN set -eu; \
    url="https://github.com/aoomee/Serein/releases/download/$VERSION"; \
    case "$VERSION" in \
        v3.4.2-serein.[1-4]) file="sereinpanel-linux-$TARGETARCH.tar.gz" ;; \
        *) file="serein-linux-$TARGETARCH.tar.gz" ;; \
    esac; \
    work="$(mktemp -d)"; cd "$work"; \
    curl -fsSL --retry 3 "$url/SHA256SUMS" -o SHA256SUMS; \
    curl -fsSL --retry 3 "$url/$file" -o "$file"; \
    grep -F "  $file" SHA256SUMS | sha256sum --check -; \
    tar -xzf "$file" ./ARCH ./LICENSE ./config.example.yml ./ace ./cli; \
    test "$(cat ARCH)" = "$TARGETARCH"; \
    install -Dm644 -t /usr/share/serein LICENSE config.example.yml; \
    install -m755 ace /usr/local/bin/ace; \
    install -m755 cli /usr/local/bin/acepanel; \
    cd /; rm -rf "$work"

# 发布工作流直接打包本次构建的文件。
FROM runtime AS packaged
COPY LICENSE config.example.yml /usr/share/serein/
COPY --chmod=755 ace /usr/local/bin/ace
COPY --chmod=755 cli /usr/local/bin/acepanel

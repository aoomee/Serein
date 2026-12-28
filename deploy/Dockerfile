FROM debian:trixie-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates curl iproute2 procps tar unzip xz-utils \
    && rm -rf /var/lib/apt/lists/*
COPY LICENSE config.example.yml /usr/share/sereinpanel/
COPY --chmod=755 ace /usr/local/bin/ace
COPY --chmod=755 cli /usr/local/bin/acepanel
COPY --chmod=755 entrypoint.sh /usr/local/bin/entrypoint
WORKDIR /opt/ace
EXPOSE 8888
HEALTHCHECK --interval=15s --start-period=30s --start-interval=2s --timeout=5s \
    CMD curl -kfsS https://127.0.0.1:8888/robots.txt || exit 1
ENTRYPOINT ["/usr/local/bin/entrypoint"]

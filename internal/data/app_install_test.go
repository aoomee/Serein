package data

import (
	"encoding/json"
	"os/exec"
	"strings"
	"testing"

	"github.com/leonelquinteros/gotext"
	"github.com/libtnb/assert/check"
	"github.com/libtnb/assert/must"

	"github.com/acepanel/panel/v3/pkg/api"
	"github.com/acepanel/panel/v3/pkg/config"
	"github.com/acepanel/panel/v3/pkg/shell"
)

func TestWebServerInstallPages(t *testing.T) {
	const page = `cat >${server}/html/index.html <<EOF
<title>AcePanel</title>
<h1>AcePanel</h1>
<p>This is the default page of AcePanel!</p>
<p>Website not found</p>
<p><em>Powered by <a href="https://example.org">Example</a></em></p>
EOF
cat >${server}/html/stop.html <<EOF
<h1>Website Suspended</h1>
<p><em>Powered by <a href="https://example.org">Example</a></em></p>
EOF
echo "installed"
`
	for _, slug := range []string{"nginx", "openresty", "apache", "caddy", "openlitespeed"} {
		t.Run(slug, func(t *testing.T) {
			script := filterInstaller(t, slug, page)
			check.NotContains(t, script, "https://")
			check.NotContains(t, script, "AcePanel")
			check.Contains(t, script, "<p>Website not found</p>")
			check.Contains(t, script, "<h1>Website Suspended</h1>")
			check.Contains(t, script, `echo "installed"`)
		})
	}
}

func TestContainerInstallKeepsRegistrySettings(t *testing.T) {
	podman := filterInstaller(t, "podman", `if ${in_china} && ! grep -q 'mirror.example' /etc/containers/registries.conf; then
    cat >>/etc/containers/registries.conf <<EOF
[[registry]]
location = "docker.io"
[[registry.mirror]]
location = "mirror.example"
EOF
fi
echo "install compose"
`)
	check.Equal(t, podman, "echo \"install compose\"\n")

	// 只运行模拟的二级安装器，不访问网络和系统配置。
	docker := filterInstaller(t, "docker", `curl() {
    echo 'change_docker_registry_mirror() { echo changed; }'
    echo '    change_docker_registry_mirror'
    echo 'printf "%s" "$*"'
}
bash <(curl -fsS https://linuxmirrors.cn/docker-lite.sh) --source example.org --source-registry mirror.example --protocol https
echo "" >/etc/docker/daemon.json
`)
	must.NotContains(t, docker, "/etc/docker")
	check.NotContains(t, docker, "mirror.example")
	out, err := shell.Exec(t.Context(), docker)
	must.NoError(t, err)
	check.Equal(t, out, "--source example.org --pure-mode --protocol https")

	failed := strings.Replace(docker, "curl() {", "curl() { return 7;", 1)
	_, err = shell.Exec(t.Context(), failed)
	check.Error(t, err)
}

func filterInstaller(t *testing.T, slug, script string) string {
	t.Helper()
	cmd := exec.CommandContext(t.Context(), "sed", "-E", installScriptRules(slug))
	cmd.Stdin = strings.NewReader(script)
	out, err := cmd.CombinedOutput()
	must.NoError(t, err, check.Msgf("%s", out))
	return string(out)
}

func TestAppScriptSelection(t *testing.T) {
	conf := &config.Config{}
	conf.App.DownloadEndpoint = "example.org"
	repo := &appRepo{t: gotext.NewLocale("", "en"), conf: conf}
	var item api.App
	must.NoError(t, json.Unmarshal([]byte(`{"slug":"nginx","channels":[{"slug":"stable","panel":"3.0.0","version":"2","install":"/install.sh","update":"/update.sh","uninstall":"/uninstall.sh"}]}`), &item))
	install, err := repo.ResolveScript(&item, "stable", "install", "")
	must.NoError(t, err)
	check.Contains(t, install, "sed -E")
	for _, action := range []string{"update", "uninstall"} {
		script, err := repo.ResolveScript(&item, "stable", action, "2")
		must.NoError(t, err)
		check.Equal(t, script, shell.RemoteScript("https://example.org/"+action+".sh", "stable", "2"))
	}
	item.Slug = "mysql"
	script, err := repo.ResolveScript(&item, "stable", "install", "")
	must.NoError(t, err)
	check.Equal(t, script, shell.RemoteScript("https://example.org/install.sh", "stable", "2"))
}

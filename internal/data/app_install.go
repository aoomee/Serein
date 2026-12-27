package data

// 只处理安装包自带的默认内容，不改动已部署的网站或容器配置。
func installScriptRules(slug string) string {
	switch slug {
	case "nginx", "openresty", "apache", "caddy", "openlitespeed":
		// 这些安装脚本用 heredoc 单独生成默认页和停用页。
		return `
/^cat .*\/(index|stop)[.]html <<EOF$/,/^EOF$/ {
  /<p><em>Powered by /d
  /<p>This is the default page of AcePanel!/d
  s|<title>AcePanel</title>|<title>Website unavailable</title>|
  s|<h1>AcePanel</h1>|<h1>Website not found</h1>|
}`
	case "podman":
		// 删除安装器追加的整段镜像配置，避免留下空的 registry 表。
		return `/^if .*grep .*\/etc\/containers\/registries[.]conf; then$/,/^fi$/d`
	case "docker":
		// 跳过二级安装器的镜像重写步骤，同时保留用户已有的 daemon.json。
		return `
/linuxmirrors[.]cn\/docker-lite[.]sh/ {
  s/ --source-registry [^ ]+/ --pure-mode/
  s#^([[:space:]]*)bash <\((curl .*docker-lite[.]sh)\) (.*)$#\1installer=$(\2) || exit 1\
\1installer=$(sed -E '/^[[:space:]]*change_docker_registry_mirror[[:space:]]*$/d' <<<"$installer") || exit 1\
\1[[ "$installer" =~ [^[:space:]] ]] || exit 1\
\1bash -n <<<"$installer" || exit 1\
\1bash -s -- \3 <<<"$installer" || exit 1#
}
/^[[:space:]]*echo "" *> *\/etc\/docker\/daemon[.]json$/d`
	default:
		return ""
	}
}

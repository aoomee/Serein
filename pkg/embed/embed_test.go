package embed

import (
	"io/fs"
	"testing"

	"github.com/libtnb/assert/check"
	"github.com/libtnb/assert/must"
)

func TestLocalized(t *testing.T) {
	fallback, err := ErrorFS.ReadFile("error/418.html")
	must.NoError(t, err)

	for _, locale := range []string{"", "en", "xx_XX"} {
		content, err := Localized(ErrorFS, "error/418.html", locale)
		must.NoError(t, err)
		check.Equal(t, string(content), string(fallback))
	}
}

// 每种有译文的语言都要有对应的静态页面
func TestLocalizedPages(t *testing.T) {
	entries, err := LocalesFS.ReadDir("locales")
	must.NoError(t, err)

	for _, entry := range entries {
		if !entry.IsDir() {
			continue
		}
		suffix := "_" + entry.Name() + ".html"
		_, err = ErrorFS.ReadFile("error/418" + suffix)
		check.NoError(t, err)
		for _, page := range []string{"index", "404"} {
			_, err = WebsiteFS.ReadFile("website/" + page + suffix)
			check.NoError(t, err)
		}
	}
}

func TestStaticPagesHaveNoExternalLinks(t *testing.T) {
	for dir, pages := range map[string]fs.FS{"website": WebsiteFS, "error": ErrorFS} {
		names, err := fs.Glob(pages, dir+"/*.html")
		must.NoError(t, err)
		for _, name := range names {
			t.Run(name, func(t *testing.T) {
				content, err := fs.ReadFile(pages, name)
				must.NoError(t, err)
				check.NotContains(t, string(content), "://")
				check.NotContains(t, string(content), `="//`)
			})
		}
	}
}

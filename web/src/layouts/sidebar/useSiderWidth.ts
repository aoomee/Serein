import { theme } from 'antd'

import { usePx } from '@/design/scale'
import { translateTitle } from '@/locales/menu'
import { useThemeStore, useVisibleMenus } from '@/stores'

const context = document.createElement('canvas').getContext('2d')!

function measure(text: string, font: string) {
  context.font = font
  return context.measureText(text).width
}

/** 侧栏宽度紧凑贴合当前语言下最长的菜单文字与面板名称，消除右侧多余留白 */
export function useSiderWidth() {
  const px = usePx()
  const menus = useVisibleMenus()
  const { name, logo } = useThemeStore()
  const { token } = theme.useToken()

  const menu = Math.max(
    ...menus.map(({ title }) =>
      measure(translateTitle(title), `500 ${token.fontSize}px ${token.fontFamily}`),
    ),
  )
  const label = measure(name, `${token.fontWeightStrong} ${token.fontSize}px ${token.fontFamily}`)

  // 给菜单图标、间距和两侧留边预留空间，长名称和其他语言按实际字宽展开。
  return Math.ceil(Math.min(px(200), Math.max(px(108), menu + px(64), label + px(logo ? 50 : 24))))
}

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
  const name = useThemeStore((state) => state.name)
  const hasLogo = useThemeStore((state) => !!state.logo)
  const { token } = theme.useToken()

  const menu = Math.max(
    ...menus.map(
      ({ title, group }) =>
        measure(translateTitle(title), `${token.fontSize}px ${token.fontFamily}`) +
        // 设置右侧还有折叠按钮
        (group === 'setting' ? px(36) : 0),
    ),
  )
  const label = measure(name, `${token.fontWeightStrong} ${px(16)}px ${token.fontFamily}`)

  // 紧凑包裹图标占位与左右对称留白
  return Math.min(
    Math.ceil(Math.max(px(36) + menu, px(hasLogo ? 42 : 10) + label)) + px(14),
    px(196),
  )
}

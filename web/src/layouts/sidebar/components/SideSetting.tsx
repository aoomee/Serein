import clsx from 'clsx'

import { useResponsive } from '@/hooks/useResponsive'
import MenuCollapse from '@/layouts/header/components/MenuCollapse'
import { useThemeStore, useVisibleMenus } from '@/stores'

import SideMenu from './SideMenu'

/** 设置项紧跟主菜单，折叠时切换按钮平滑上移 */
export default function SideSetting() {
  const { isMobile } = useResponsive()
  const collapsed = useThemeStore((state) => state.collapsed) && !isMobile
  const menus = useVisibleMenus().filter(({ group }) => group === 'setting')

  return (
    <div
      className={clsx(
        'relative mt-1.5 flex shrink-0 flex-col justify-end transition-[height] duration-200',
        collapsed ? 'h-21' : 'h-11',
      )}
    >
      <SideMenu menus={menus} className={collapsed ? undefined : 'pe-10'} />
      <MenuCollapse
        className={clsx(
          'absolute end-0 bg-bg-glass text-text-secondary shadow-sm transition-[bottom,background-color] duration-200 hover:bg-bg-elevated',
          collapsed ? 'bottom-11' : 'bottom-1',
        )}
      />
    </div>
  )
}

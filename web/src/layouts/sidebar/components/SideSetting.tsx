import clsx from 'clsx'

import { useResponsive } from '@/hooks/useResponsive'
import MenuCollapse from '@/layouts/header/components/MenuCollapse'
import { useThemeStore, useVisibleMenus } from '@/stores'

import SideMenu from './SideMenu'

/** 设置和折叠按钮固定在侧栏底部 */
export default function SideSetting() {
  const { isMobile } = useResponsive()
  const collapsed = useThemeStore((state) => state.collapsed) && !isMobile
  const menus = useVisibleMenus().filter(({ group }) => group === 'setting')

  return (
    <div
      className={clsx(
        'relative mt-1 flex shrink-0 flex-col justify-end border-t border-border-default transition-[height] duration-200',
        collapsed ? 'h-23' : 'h-13',
      )}
    >
      <SideMenu menus={menus} className={collapsed ? undefined : 'pe-10'} />
      <MenuCollapse
        className={clsx(
          'absolute end-0 text-text-secondary transition-[bottom,background-color] duration-200 hover:bg-bg-subtle',
          collapsed ? 'bottom-12' : 'bottom-0.5',
        )}
      />
    </div>
  )
}

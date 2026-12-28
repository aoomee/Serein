import { useResponsive } from '@/hooks/useResponsive'
import { useThemeStore, useVisibleMenus } from '@/stores'

import SideLogo from './components/SideLogo'
import SideMenu from './components/SideMenu'
import SideSetting from './components/SideSetting'

export default function IndexView() {
  const { isMobile } = useResponsive()
  const collapsed = useThemeStore((state) => state.collapsed) && !isMobile
  const menus = useVisibleMenus().filter(({ group }) => group !== 'setting')

  return (
    <div className="flex h-full flex-col gap-3">
      <SideLogo />
      <div
        className="grid min-h-0 flex-1 gap-1.5"
        style={{
          gridTemplateRows: `repeat(${menus.length}, minmax(0, 1fr)) repeat(${collapsed ? 2 : 1}, minmax(2rem, 1fr))`,
        }}
      >
        <SideMenu
          menus={menus}
          className={`row-start-1 flex min-h-0 cus-scroll-y flex-col justify-between gap-1.5 [&>.ant-menu-item]:max-h-13 [&>.ant-menu-item]:min-h-8 [&>.ant-menu-item]:flex-1 ${collapsed ? 'row-end-[-3]' : 'row-end-[-2]'}`}
        />
        <SideSetting collapsed={collapsed} />
      </div>
    </div>
  )
}

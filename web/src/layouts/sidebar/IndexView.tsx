import clsx from 'clsx'

import { useResponsive } from '@/hooks/useResponsive'
import { useThemeStore, useVisibleMenus } from '@/stores'

import SideLogo from './components/SideLogo'
import SideMenu from './components/SideMenu'

export default function IndexView() {
  const { isMobile } = useResponsive()
  const collapsed = useThemeStore((state) => state.collapsed)
  const menus = useVisibleMenus()
  const main = menus.filter(({ group }) => group !== 'setting')
  const settings = menus.filter(({ group }) => group === 'setting')
  const compact = collapsed && !isMobile

  return (
    <div className="flex h-full flex-col gap-3">
      <SideLogo />
      <div
        className={clsx(
          'flex min-h-0 flex-1 flex-col bg-bg-elevated p-1.5 shadow-sm',
          compact ? 'rounded-[32px]' : 'rounded-[28px]',
        )}
      >
        <SideMenu
          menus={main}
          className="flex min-h-0 flex-1 cus-scroll-y flex-col justify-between gap-0.5 [&>.ant-menu-item]:max-h-11 [&>.ant-menu-item]:min-h-8 [&>.ant-menu-item]:flex-1"
        />
      </div>
      {settings.length > 0 && (
        <div className="shrink-0 rounded-full bg-bg-elevated p-1.5 shadow-sm">
          <SideMenu menus={settings} className="[&>.ant-menu-item]:h-10" />
        </div>
      )}
    </div>
  )
}

import clsx from 'clsx'

import MenuCollapse from '@/layouts/header/components/MenuCollapse'
import { useVisibleMenus } from '@/stores'

import SideMenu from './SideMenu'

/** 设置和折叠按钮固定在侧栏底部 */
export default function SideSetting({ collapsed }: { collapsed: boolean }) {
  const menus = useVisibleMenus().filter(({ group }) => group === 'setting')

  return (
    <div
      className={clsx(
        'flex min-h-0 items-center gap-1.5',
        collapsed && 'row-span-2 flex-col-reverse',
      )}
    >
      <SideMenu
        menus={menus}
        className="h-full max-h-13 min-h-0 w-full min-w-0 flex-1 self-end [&>.ant-menu-item]:h-full"
      />
      <MenuCollapse
        className={clsx(
          'h-full max-h-13 shrink-0 rounded-full bg-bg-elevated text-text-secondary hover:bg-brand-subtle',
          collapsed ? 'min-h-0 w-full flex-1' : 'aspect-square w-auto self-end',
        )}
      />
    </div>
  )
}

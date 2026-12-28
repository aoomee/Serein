import { useVisibleMenus } from '@/stores'

import SideLogo from './components/SideLogo'
import SideMenu from './components/SideMenu'

export default function IndexView() {
  const menus = useVisibleMenus()
  const main = menus.filter(({ group }) => group !== 'setting')
  const settings = menus.filter(({ group }) => group === 'setting')

  return (
    <div className="flex h-full flex-col gap-3">
      <SideLogo />
      <div
        className="grid min-h-0 flex-1 gap-1.5"
        style={{
          gridTemplateRows: `repeat(${Math.max(1, main.length)}, minmax(0, 1fr)) minmax(2rem, 1fr)`,
        }}
      >
        <SideMenu
          menus={main}
          className="row-start-1 row-end-[-2] flex min-h-0 cus-scroll-y flex-col justify-between gap-1.5 [&>.ant-menu-item]:max-h-13 [&>.ant-menu-item]:min-h-8 [&>.ant-menu-item]:flex-1"
        />
        <SideMenu
          menus={settings}
          className="h-full max-h-13 min-h-0 self-end [&>.ant-menu-item]:h-full"
        />
      </div>
    </div>
  )
}

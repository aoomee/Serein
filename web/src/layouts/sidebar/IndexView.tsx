import { useVisibleMenus } from '@/stores'

import SideLogo from './components/SideLogo'
import SideMenu from './components/SideMenu'
import SideSetting from './components/SideSetting'

export default function IndexView() {
  const menus = useVisibleMenus().filter(({ group }) => group !== 'setting')

  return (
    <div className="flex h-full flex-col px-2.5 pb-2">
      <SideLogo />
      <SideMenu
        menus={menus}
        className="flex min-h-0 flex-1 cus-scroll-y flex-col justify-evenly gap-0.5"
      />
      <SideSetting />
    </div>
  )
}

import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import clsx from 'clsx'

import { useResponsive } from '@/hooks/useResponsive'
import { useThemeStore } from '@/stores'
import { $gettext } from '@/utils/gettext'

export default function MenuCollapse({ className }: { className?: string }) {
  const { isMobile } = useResponsive()
  const { collapsed, setCollapsed, drawerOpen, setDrawerOpen } = useThemeStore()
  const folded = isMobile ? !drawerOpen : collapsed

  return (
    <Button
      type="text"
      className={clsx(
        'flex size-8.5 shrink-0 items-center justify-center rounded-full bg-bg-tray p-0 text-text-secondary shadow-tray transition-colors hover:bg-brand-subtle hover:text-brand',
        className,
      )}
      icon={folded ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
      title={$gettext('Menu Zoom')}
      onClick={() => (isMobile ? setDrawerOpen(!drawerOpen) : setCollapsed(!collapsed))}
    />
  )
}

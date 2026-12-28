import { Drawer, Layout } from 'antd'
import clsx from 'clsx'
import { useEffect, useLayoutEffect } from 'react'
import { useLocation } from 'react-router'

import HealthBanner from '@/components/system/HealthBanner'
import { usePx } from '@/design/scale'
import { useResponsive } from '@/hooks/useResponsive'
import { useCurrentPage } from '@/router/useCurrentPage'
import { useTabStore, useThemeStore } from '@/stores'

import AppMain from './AppMain'
import AppHeader from './header/IndexView'
import SideBar from './sidebar/IndexView'
import { useSiderWidth } from './sidebar/useSiderWidth'

export default function IndexView() {
  const { breakpoint, isMobile } = useResponsive()
  const px = usePx()
  const siderWidth = useSiderWidth()
  const { collapsed, setCollapsed, drawerOpen, setDrawerOpen } = useThemeStore()
  const { title, keepAlive = false } = useCurrentPage()
  const addTab = useTabStore((state) => state.addTab)
  const location = useLocation()

  useEffect(() => {
    addTab({ path: location.pathname, title: location.state?.title ?? title, keepAlive })
  }, [addTab, location, title, keepAlive])

  // 平板进入时折叠侧边栏，绘制前完成以免闪动
  useLayoutEffect(() => {
    if (breakpoint === 'tablet') setCollapsed(true)
  }, [breakpoint, setCollapsed])

  return (
    <Layout hasSider className={clsx('h-full bg-bg-base', !isMobile && 'gap-2.5 p-2.5')}>
      {isMobile ? (
        <Drawer
          placement="left"
          size={240}
          open={drawerOpen}
          closable={false}
          classNames={{ body: 'bg-bg-base p-3' }}
          onClose={() => setDrawerOpen(false)}
        >
          <SideBar />
        </Drawer>
      ) : (
        <Layout.Sider
          theme="light"
          trigger={null}
          collapsible
          collapsed={collapsed}
          width={siderWidth}
          collapsedWidth={px(48)}
          className="bg-transparent"
        >
          <SideBar />
        </Layout.Sider>
      )}
      <Layout className={clsx('min-w-0 bg-transparent', !isMobile && 'gap-2.5')}>
        <Layout.Header
          className={clsx(
            'flex items-center bg-transparent',
            isMobile ? 'border-b border-border-default bg-bg-glass px-3 backdrop-blur-xl' : 'px-0',
          )}
        >
          <AppHeader />
        </Layout.Header>
        <HealthBanner />
        <Layout.Content className="flex flex-col overflow-hidden">
          <AppMain />
        </Layout.Content>
      </Layout>
    </Layout>
  )
}

import { Drawer, Layout } from 'antd'
import clsx from 'clsx'
import { useEffect, useLayoutEffect, useState } from 'react'
import { useLocation } from 'react-router'

import HealthBanner from '@/components/system/HealthBanner'
import { usePx } from '@/design/scale'
import { useResponsive } from '@/hooks/useResponsive'
import { useCurrentPage } from '@/router/useCurrentPage'
import { useTabStore, useThemeStore } from '@/stores'

import AppMain from './AppMain'
import { HeadingSlot } from './header/heading'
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
  const onlyHome = useTabStore((state) => state.tabs.length === 1 && state.tabs[0]?.path === '/')
  const [slot, setSlot] = useState<HTMLDivElement | null>(null)
  const mergeHeader = breakpoint === 'desktop' && onlyHome && location.pathname === '/'

  useEffect(() => {
    addTab({ path: location.pathname, title: location.state?.title ?? title, keepAlive })
  }, [addTab, location, title, keepAlive])

  // 平板进入时折叠侧边栏，绘制前完成以免闪动
  useLayoutEffect(() => {
    if (breakpoint === 'tablet') setCollapsed(true)
  }, [breakpoint, setCollapsed])

  return (
    <Layout hasSider className={clsx('h-full bg-bg-base', !isMobile && 'gap-3 p-3')}>
      {isMobile ? (
        <Drawer
          placement="left"
          size={240}
          open={drawerOpen}
          closable={false}
          classNames={{ body: 'bg-bg-elevated' }}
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
          collapsedWidth={px(64)}
          className="overflow-hidden rounded-2xl bg-bg-elevated shadow-sm"
        >
          <SideBar />
        </Layout.Sider>
      )}
      <Layout className={clsx('min-w-0 bg-transparent', !isMobile && 'gap-3')}>
        <Layout.Header
          className={clsx(
            'flex items-center bg-bg-elevated',
            isMobile ? 'border-b border-border-default px-2' : 'rounded-2xl px-3 shadow-sm',
          )}
        >
          <AppHeader headingRef={mergeHeader ? setSlot : undefined} />
        </Layout.Header>
        <HealthBanner />
        <Layout.Content className="flex flex-col overflow-hidden">
          <HeadingSlot.Provider value={mergeHeader ? slot : null}>
            <AppMain />
          </HeadingSlot.Provider>
        </Layout.Content>
      </Layout>
    </Layout>
  )
}

import { useResponsive } from '@/hooks/useResponsive'
import ContextMenu from '@/layouts/tab/components/ContextMenu'
import AppTab from '@/layouts/tab/IndexView'
import { translateTitle } from '@/locales/menu'
import { useCurrentTitle } from '@/router/useCurrentPage'

import FullScreen from './components/FullScreen'
import MenuCollapse from './components/MenuCollapse'
import ReloadPage from './components/ReloadPage'
import StickyNote from './components/StickyNote'
import TaskStatus from './components/TaskStatus'
import ThemeMode from './components/ThemeMode'
import UserAvatar from './components/UserAvatar'

export default function IndexView({
  headingRef,
}: {
  headingRef?: (node: HTMLDivElement | null) => void
}) {
  const { isMobile } = useResponsive()
  const title = useCurrentTitle()

  return (
    <>
      {isMobile ? (
        <>
          <MenuCollapse />
          <span className="min-w-0 flex-1 truncate ps-1 text-lg font-semibold tracking-tight">
            {translateTitle(title)}
          </span>
        </>
      ) : headingRef ? (
        <ContextMenu path="/">
          <div
            ref={headingRef}
            className="min-w-0 flex-1 border-e border-border-default ps-1.5 pe-4 leading-normal"
          />
        </ContextMenu>
      ) : (
        <AppTab />
      )}
      <div className="flex shrink-0 items-center gap-1 md:gap-1.5 md:ps-4">
        <TaskStatus />
        <StickyNote />
        {!isMobile && (
          <>
            <ReloadPage />
            <FullScreen />
          </>
        )}
        <ThemeMode />
        <UserAvatar />
      </div>
    </>
  )
}

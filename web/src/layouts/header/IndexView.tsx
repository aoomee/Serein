import { useResponsive } from '@/hooks/useResponsive'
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
      <MenuCollapse className="me-1.5 md:me-2" />
      {isMobile ? (
        <span className="min-w-0 flex-1 truncate ps-1 text-lg font-semibold tracking-tight">
          {translateTitle(title)}
        </span>
      ) : headingRef ? (
        <div ref={headingRef} className="min-w-0 flex-1 pe-3 leading-normal" />
      ) : (
        <AppTab />
      )}
      <div className="serein-tray shrink-0 gap-1 p-1">
        <div className="serein-island gap-0.5 p-0.5">
          <TaskStatus />
          <StickyNote />
          {!isMobile && (
            <>
              <ReloadPage />
              <FullScreen />
            </>
          )}
        </div>
        <ThemeMode />
        <UserAvatar />
      </div>
    </>
  )
}

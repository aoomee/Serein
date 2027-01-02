import { KeyOutlined, LogoutOutlined, UserOutlined } from '@ant-design/icons'
import { Button, Dropdown } from 'antd'
import { lazy, Suspense, useState } from 'react'

import user from '@/api/panel/user'
import { useUserStore } from '@/stores'
import { confirmAction } from '@/utils/confirm'
import { message } from '@/utils/feedback'
import { $gettext } from '@/utils/gettext'

const PasswordModal = lazy(() => import('@/views/setting/PasswordModal'))

export default function UserAvatar() {
  const username = useUserStore((state) => state.username)
  // 首次打开时才加载弹窗
  const [passwordOpen, setPasswordOpen] = useState<boolean>()

  const handleLogout = () =>
    confirmAction({
      type: 'info',
      title: $gettext('Logout'),
      okText: $gettext('Logout'),
      content: $gettext('Confirm logout?'),
      onConfirm: async () => {
        await user.logout()
        message.success($gettext('Logged out successfully!'))
        useUserStore.getState().logout()
      },
    })

  return (
    <>
      <Dropdown
        trigger={['click']}
        menu={{
          items: [
            {
              key: 'changePassword',
              label: $gettext('Change Password'),
              icon: <KeyOutlined />,
              onClick: () => setPasswordOpen(true),
            },
            {
              key: 'logout',
              label: $gettext('Logout'),
              icon: <LogoutOutlined />,
              onClick: handleLogout,
            },
          ],
        }}
      >
        <Button
          type="text"
          aria-label={username || $gettext('Unknown')}
          className="serein-island flex h-8 items-center gap-1.5 rounded-full ps-1 pe-2.5 text-base font-medium text-text-primary hover:bg-bg-elevated hover:text-brand max-[400px]:w-8 max-[400px]:justify-center max-[400px]:p-0"
        >
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-subtle text-xs text-brand">
            <UserOutlined />
          </span>
          <span className="max-w-28 truncate max-[400px]:hidden">
            {username || $gettext('Unknown')}
          </span>
        </Button>
      </Dropdown>
      {passwordOpen !== undefined && (
        <Suspense fallback={null}>
          <PasswordModal open={passwordOpen} onOpenChange={setPasswordOpen} />
        </Suspense>
      )}
    </>
  )
}

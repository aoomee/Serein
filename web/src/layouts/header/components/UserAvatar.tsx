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
          className="ms-1 flex h-9 items-center gap-2 rounded-full bg-bg-elevated px-3.5 text-base font-medium shadow-sm hover:bg-bg-elevated max-[400px]:w-9 max-[400px]:p-0"
        >
          <UserOutlined className="text-xs text-text-secondary" />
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

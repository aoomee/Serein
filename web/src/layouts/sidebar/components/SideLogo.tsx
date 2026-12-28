import { Typography } from 'antd'
import clsx from 'clsx'
import { useState } from 'react'
import { Link } from 'react-router'

import logoImg from '@/assets/images/logo.svg'
import { useResponsive } from '@/hooks/useResponsive'
import { useThemeStore } from '@/stores'

export default function SideLogo() {
  const { isMobile } = useResponsive()
  const { name, logo, collapsed, setDrawerOpen } = useThemeStore()
  const [failedLogo, setFailedLogo] = useState('')
  const showLogo = logo && logo !== failedLogo
  const compact = collapsed && !isMobile

  return (
    <Link
      to="/"
      aria-label={name}
      className={clsx(
        'flex h-13 shrink-0 items-center justify-center gap-2.5 rounded-2xl bg-bg-elevated shadow-sm',
        compact ? 'px-0' : 'px-2',
      )}
      onClick={() => setDrawerOpen(false)}
    >
      <img
        src={showLogo ? logo : logoImg}
        alt=""
        onError={() => setFailedLogo(logo)}
        className="size-7 shrink-0 object-contain"
      />
      {!compact && (
        <Typography.Text strong ellipsis={{ tooltip: name }} className="text-lg tracking-tight">
          {name}
        </Typography.Text>
      )}
    </Link>
  )
}

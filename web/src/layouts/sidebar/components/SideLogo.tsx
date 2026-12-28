import { Typography } from 'antd'
import clsx from 'clsx'
import { useState } from 'react'
import { Link } from 'react-router'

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
        'flex h-11 shrink-0 items-center gap-2',
        compact ? 'justify-center px-0' : 'px-3',
      )}
      onClick={() => setDrawerOpen(false)}
    >
      {showLogo && (
        <img
          src={logo}
          alt=""
          onError={() => setFailedLogo(logo)}
          className="size-6 shrink-0 object-contain"
        />
      )}
      {(!compact || !showLogo) && (
        <Typography.Text
          strong
          ellipsis={compact ? false : { tooltip: name }}
          className="text-lg tracking-tight"
        >
          {compact ? Array.from(name.trim())[0]?.toUpperCase() || 'S' : name}
        </Typography.Text>
      )}
    </Link>
  )
}

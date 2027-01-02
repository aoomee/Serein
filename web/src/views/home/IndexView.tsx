import {
  DatabaseOutlined,
  DockerOutlined,
  DownOutlined,
  GlobalOutlined,
  ProjectOutlined,
  ScheduleOutlined,
  CloudDownloadOutlined,
  CloudServerOutlined,
} from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Alert, Button, Card, Dropdown, Flex, Skeleton, Tooltip, Typography } from 'antd'
import { useContext, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router'

import home from '@/api/panel/home'
import LoadError from '@/components/system/LoadError'
import PageContainer from '@/components/system/PageContainer'
import { useResponsive } from '@/hooks/useResponsive'
import { HeadingSlot } from '@/layouts/header/heading'
import ContextMenu from '@/layouts/tab/components/ContextMenu'
import { useTabStore, useVisibleMenus } from '@/stores'
import { formatDuration } from '@/utils/common'
import { confirmAction } from '@/utils/confirm'
import { message } from '@/utils/feedback'
import { $gettext } from '@/utils/gettext'
import { muteAlert } from '@/utils/http'
import { openPage } from '@/utils/navigation'

import QuickApps from './QuickApps'
import RealtimeMonitor from './RealtimeMonitor'
import ResourceOverview from './ResourceOverview'

const updateTTL = 6 * 3600 * 1000

export default function IndexView() {
  const slot = useContext(HeadingSlot)
  const [nets, setNets] = useState<string[]>([])
  const [disks, setDisks] = useState<string[]>([])
  // 面板或服务器重启后停止采样
  const [paused, setPaused] = useState(false)
  const {
    data: systemInfo,
    error,
    refetch,
  } = useQuery({
    queryKey: ['home', 'systemInfo'],
    queryFn: () => muteAlert(() => home.systemInfo()),
  })
  const source = { nets, disks, paused }

  // 固定的标签页切走再回来时恢复采样
  useEffect(() => () => setPaused(false), [])

  const heading = (
    <Flex align="center" justify="space-between" gap="small">
      <Identity info={systemInfo} failed={!!error} />
      <Actions onRestarted={() => setPaused(true)} />
    </Flex>
  )
  return (
    <PageContainer bare>
      {window.location.protocol === 'http:' && (
        <Alert
          showIcon
          type="error"
          // 手机上按钮另起一行，与文字左对齐
          className="max-md:flex-wrap"
          classNames={{ actions: 'max-md:mt-2 max-md:basis-full max-md:ps-3.5' }}
          title={$gettext(
            'You are accessing the panel over unencrypted HTTP. Passwords, sessions and everything you do here can be intercepted or tampered with on the network. HTTP access will be removed in an upcoming release, please enable HTTPS in the panel settings as soon as possible.',
          )}
          action={
            <Button size="small" onClick={() => openPage('/setting', 'safe')}>
              {$gettext('Enable HTTPS')}
            </Button>
          }
        />
      )}
      {systemInfo?.os_eol && (
        <Alert
          showIcon
          type="info"
          title={$gettext(
            'Your operating system %{ os_name } has reached its end-of-life. Please consider upgrading to a supported version to ensure optimal performance and security.',
            { os_name: systemInfo.os_name },
          )}
        />
      )}
      {systemInfo && !systemInfo.os_supported && (
        <Alert
          showIcon
          type="warning"
          title={$gettext(
            'Your operating system %{ os_name } is not officially supported. Some features may not work as expected. Please consider using a supported operating system for the best experience.',
            { os_name: systemInfo.os_name },
          )}
        />
      )}
      {slot ? createPortal(<ContextMenu path="/">{heading}</ContextMenu>, slot) : heading}
      <Counts />
      <ResourceOverview {...source} />
      {/* 右侧图表随左侧两块的总高度伸缩，窄屏排成一列 */}
      <div data-home-panels className="grid grow gap-2.5 md:gap-3 lg:grid-cols-2">
        <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-3">
          <QuickApps />
          <Card
            variant="borderless"
            title={$gettext('Environment Information')}
            className="flex flex-col max-lg:order-last lg:flex-auto"
            classNames={{ body: 'flex flex-1 pt-0' }}
          >
            <EnvironmentInfo info={systemInfo} error={error} onRetry={refetch} />
          </Card>
        </div>
        <RealtimeMonitor
          source={source}
          netOptions={systemInfo?.nets}
          diskOptions={systemInfo?.disks}
          onNetsChange={setNets}
          onDisksChange={setDisks}
        />
      </div>
    </PageContainer>
  )
}

function Identity({ info, failed }: { info: any; failed: boolean }) {
  if (!info) return failed ? '-' : <Skeleton.Input active size="small" />

  return (
    <Flex
      align="center"
      className="min-w-0 flex-1 gap-2.5 max-md:flex-col max-md:items-start max-md:gap-0"
    >
      <CloudServerOutlined className="text-xl text-brand max-md:hidden" />
      <Typography.Title
        level={4}
        title={info.hostname}
        className="m-0 min-w-0 truncate tracking-tight max-md:max-w-full max-md:text-lg"
      >
        {info.hostname}
      </Typography.Title>
      <span className="shrink-0 text-xs text-text-secondary tabular-nums lg:max-[1100px]:hidden">
        Serein {info.panel_version}
      </span>
    </Flex>
  )
}

function Actions({ onRestarted }: { onRestarted: () => void }) {
  const { isMobile } = useResponsive()
  const [restarting, setRestarting] = useState(false)
  // 离线模式下后端直接拒绝，失败后不再重试
  const { data: hasUpdate } = useQuery({
    queryKey: ['home', 'checkUpdate'],
    queryFn: () => home.checkUpdate(),
    select: ({ update }) => update,
    staleTime: updateTTL,
    gcTime: updateTTL,
    retryOnMount: false,
  })

  const restartPanel = async () => {
    setRestarting(true)
    const close = message.loading($gettext('Panel restarting...'), 0)
    try {
      await home.restart()
    } finally {
      close()
      setRestarting(false)
    }
    onRestarted()
    message.success($gettext('Panel restarted successfully'))
    // 期间切到别的标签页则不重载，以免打断操作
    setTimeout(() => {
      if (window.location.pathname === '/') useTabStore.getState().reloadTab()
    }, 3000)
  }

  const restartServer = () =>
    confirmAction({
      title: $gettext('Restart Server'),
      content: $gettext(
        'Are you sure you want to restart the server? This will disconnect all connections.',
      ),
      okText: $gettext('Restart'),
      onConfirm: async () => {
        await home.restartServer()
        onRestarted()
        message.loading($gettext('Server restarting...'))
      },
    })

  return (
    <Flex wrap gap="small">
      <Tooltip title={hasUpdate && $gettext('A new version is available')}>
        <Button
          icon={!isMobile && <CloudDownloadOutlined />}
          type={hasUpdate ? 'primary' : 'default'}
          onClick={() => openPage('/update')}
        >
          {$gettext('Update')}
        </Button>
      </Tooltip>
      <Dropdown
        trigger={['click']}
        disabled={restarting}
        menu={{
          items: [
            { key: 'panel', label: $gettext('Restart Panel'), onClick: restartPanel },
            {
              key: 'server',
              label: $gettext('Restart Server'),
              danger: true,
              onClick: restartServer,
            },
          ],
        }}
      >
        <Button type="primary" loading={restarting} icon={<DownOutlined />} iconPlacement="end">
          {$gettext('Restart')}
        </Button>
      </Dropdown>
    </Flex>
  )
}

function Counts() {
  const menus = useVisibleMenus()
  const { data } = useQuery({
    queryKey: ['home', 'countInfo'],
    queryFn: () => muteAlert(() => home.countInfo()),
  })

  const items = [
    {
      label: $gettext('Website'),
      value: data?.website,
      to: '/website',
      icon: <GlobalOutlined />,
      accent: 'bg-brand-subtle text-brand group-hover:bg-brand group-hover:text-white',
    },
    {
      label: $gettext('Database'),
      value: data?.database,
      to: '/database',
      icon: <DatabaseOutlined />,
      accent: 'bg-iris-subtle text-iris group-hover:bg-iris group-hover:text-white',
    },
    {
      label: $gettext('Project'),
      value: data?.project,
      to: '/project',
      icon: <ProjectOutlined />,
      accent: 'bg-jade-subtle text-jade group-hover:bg-jade group-hover:text-white',
    },
    {
      label: $gettext('Container'),
      value: data?.container,
      to: '/container',
      icon: <DockerOutlined />,
      accent: 'bg-sky-subtle text-sky group-hover:bg-sky group-hover:text-white',
    },
    {
      label: $gettext('Scheduled Tasks'),
      value: data?.cron,
      to: '/task',
      tab: 'cron',
      icon: <ScheduleOutlined />,
      accent: 'bg-amber-subtle text-amber group-hover:bg-amber group-hover:text-white',
    },
    // 容器引擎未安装时后端返回 -1
  ].filter(({ to, value }) => menus.some(({ path }) => path === to) && (!data || value >= 0))

  return (
    <div className="flex flex-wrap gap-1.5 rounded-[28px] bg-bg-elevated p-2 shadow-sm empty:hidden">
      {items.map(({ label, value, to, tab, icon, accent }) => (
        <Link
          key={to}
          to={to}
          onClick={() => tab && useTabStore.getState().setView(to, tab)}
          className="group flex min-w-fit flex-1 items-center justify-center gap-3 rounded-[20px] px-3 py-1.5 transition-all hover:bg-bg-subtle max-lg:text-center max-md:px-1 lg:px-4 md:py-[clamp(0.375rem,calc(4vh-1.5rem),0.875rem)]"
        >
          <div className="min-w-0 max-lg:w-full lg:min-w-14">
            <div className="text-xs font-medium text-text-secondary xl:text-base">{label}</div>
            <div className="text-2xl font-semibold tracking-tight text-text-primary tabular-nums max-md:text-xl">
              {value ?? '-'}
            </div>
          </div>
          <span
            className={`order-first flex size-11 shrink-0 items-center justify-center rounded-full text-xl transition-colors max-lg:hidden ${accent}`}
          >
            {icon}
          </span>
        </Link>
      ))}
    </div>
  )
}

interface EnvironmentInfoProps {
  info: any
  error: Error | null
  onRetry: () => unknown
}

function EnvironmentInfo({ info, error, onRetry }: EnvironmentInfoProps) {
  if (!info) {
    if (error) return <LoadError error={error} onRetry={onRetry} />
    return <Skeleton active title={false} paragraph={{ rows: 5 }} />
  }

  const items = [
    [$gettext('System Version'), `${info.os_name} ${info.kernel_arch}`],
    [$gettext('System Kernel Version'), info.kernel_version],
    [$gettext('System Uptime'), formatDuration(info.uptime)],
    [
      $gettext('Panel Internal Version'),
      `${info.commit_hash} ${info.go_version} ${info.build_time}`,
    ],
    [
      $gettext('Panel Compile Information'),
      `${info.build_id} ${info.build_user}/${info.build_host}`,
    ],
  ]

  return (
    <dl className="m-0 grid w-full divide-y divide-border-default">
      {items.map(([label, value]) => (
        <div
          key={label}
          className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 py-1.5 lg:max-xl:gap-x-2 [@media(max-height:850px)_and_(min-width:1024px)]:py-1"
        >
          <dt className="text-xs font-medium text-text-secondary xl:text-base">{label}</dt>
          <dd className="m-0 text-end font-mono text-xs wrap-anywhere text-text-primary xl:text-[0.8125rem]">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

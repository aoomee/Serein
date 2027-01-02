import { SettingOutlined } from '@ant-design/icons'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Button, Card, Empty, Flex, Popover, Skeleton, Spin, Typography } from 'antd'
import { lazy, Suspense } from 'react'
import { Link } from 'react-router'

import app from '@/api/panel/app'
import home from '@/api/panel/home'
import { DragHandle } from '@/components/common/DragHandle'
import type SortableListType from '@/components/common/SortableList'
import LocalIcon from '@/components/custom/LocalIcon'
import AppSwitch from '@/components/system/AppSwitch'
import LoadError from '@/components/system/LoadError'
import LoadState from '@/components/system/LoadState'
import { message } from '@/utils/feedback'
import { $gettext } from '@/utils/gettext'
import { muteAlert } from '@/utils/http'
import { openPage } from '@/utils/navigation'
import { queryClient } from '@/utils/query'
import type { App } from '@/views/app/types'

// 拖拽库较大，不进首屏
const SortableList = lazy(
  () => import('@/components/common/SortableList'),
) as unknown as typeof SortableListType

interface HomeApp {
  slug: string
  name: string
  version: string
}

const appsKey = ['home', 'apps']

export default function QuickApps() {
  const { data, error, refetch } = useQuery<HomeApp[]>({
    queryKey: appsKey,
    queryFn: () => muteAlert(() => home.apps()),
  })
  const { mutateAsync, isPending, variables } = useMutation({
    mutationFn: async (next: HomeApp[]) => {
      await app.updateOrder(next.map(({ slug }) => slug))
      queryClient.setQueryData(appsKey, next)
    },
  })
  // 保存期间先按新顺序显示，失败时自动恢复
  const apps = isPending ? variables : data

  const handleMove = async (from: number, to: number) => {
    await mutateAsync(apps!.toSpliced(from, 1).toSpliced(to, 0, apps![from]!))
    message.success($gettext('Order updated'))
  }

  const renderApps = () => {
    if (!apps) {
      if (error) return <LoadError error={error} onRetry={refetch} />
      return <Skeleton active paragraph={{ rows: 5 }} />
    }
    if (!apps.length) {
      return (
        <div className="flex items-center justify-between gap-2 rounded-xl bg-bg-subtle p-3">
          <Typography.Text type="secondary">
            {$gettext('You have not set any apps to display here!')}
          </Typography.Text>
          <Button onClick={() => openPage('/app', 'app')}>{$gettext('Apps')}</Button>
        </div>
      )
    }
    return (
      <Spin spinning={isPending}>
        <div className="flex flex-wrap gap-2.5 *:min-w-0 *:flex-[1_1_max(9rem,28%)] max-md:gap-2 max-md:*:flex-[1_1_43%] lg:max-xl:gap-y-1.5">
          <Suspense
            fallback={apps.map((item) => (
              <AppTile key={item.slug} {...item} />
            ))}
          >
            <SortableList
              items={apps.map((item) => ({ ...item, _id: item.slug }))}
              onMove={handleMove}
              disabled={isPending}
            >
              {(item) => <AppTile {...item} />}
            </SortableList>
          </Suspense>
        </div>
      </Spin>
    )
  }

  return (
    <Card
      variant="borderless"
      classNames={{ body: 'pt-0 max-md:p-3 max-md:pt-0' }}
      title={$gettext('Quick Apps')}
      extra={
        <Popover
          trigger="click"
          placement="bottomRight"
          destroyOnHidden
          title={$gettext('Show in Home')}
          classNames={{ content: 'cus-scroll-y max-h-80 w-60' }}
          content={<ShownApps />}
        >
          <Button
            type="text"
            size="small"
            className="text-text-tertiary hover:text-text-primary"
            icon={<SettingOutlined />}
            title={$gettext('Customize')}
            aria-label={$gettext('Customize')}
          />
        </Popover>
      }
    >
      {renderApps()}
    </Card>
  )
}

/** 选择哪些已安装的应用显示在首页 */
function ShownApps() {
  const { data, error, refetch } = useQuery<{ items: App[] | null }>({
    queryKey: ['app', 'list', { installed: true }],
    queryFn: () => muteAlert(() => app.list(1, 10000, undefined, undefined, true)),
  })

  const handleChange = async (slug: string, show: boolean) => {
    await app.updateShow(slug, show)
    await Promise.all([refetch(), queryClient.invalidateQueries({ queryKey: appsKey })])
  }

  if (!data) return <LoadState error={error} onRetry={refetch} />
  if (!data.items?.length) return <Empty description={$gettext('App not installed')} />
  return (
    <Flex vertical className="gap-3">
      {data.items.map(({ slug, name, show }) => (
        <Flex key={slug} align="center" gap="small">
          <LocalIcon type="app" name={slug} size={20} />
          <Typography.Text ellipsis={{ tooltip: name }} className="flex-1">
            {name}
          </Typography.Text>
          <AppSwitch size="small" value={show} onChange={(next) => handleChange(slug, next)} />
        </Flex>
      ))}
    </Flex>
  )
}

function AppTile({ slug, name, version }: HomeApp) {
  return (
    <Link
      to={`/apps/${slug}`}
      draggable={false}
      className="group @container flex items-center justify-center rounded-[20px] bg-bg-subtle py-[clamp(0.5rem,calc(4vh-1.4rem),1.5rem)] ps-2 ring-1 ring-border-default/55 transition-all hover:bg-bg-elevated hover:shadow-pill max-md:py-3 lg:max-xl:py-1"
    >
      <LocalIcon
        type="app"
        name={slug}
        className="shrink-0 text-[1.75rem] @max-[10.25rem]:text-[1.375rem] @max-[9.5rem]:text-xl"
      />
      {/* 统一文字列宽，避免名称长短改变同列图标和拖动手柄的位置。 */}
      <Flex vertical className="ms-2 w-[5.25rem] min-w-0 @max-[10.25rem]:ms-1.5 @min-[14rem]:w-28">
        <Typography.Text
          strong
          className="@max-[9.5rem]:text-xs @max-[9.5rem]:tracking-tight"
          ellipsis={{ tooltip: name }}
        >
          {name}
        </Typography.Text>
        <Typography.Text type="secondary" className="text-xs" ellipsis={{ tooltip: version }}>
          {version}
        </Typography.Text>
      </Flex>
      <span className="flex shrink-0 opacity-55 transition-opacity *:size-8 group-hover:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100">
        <DragHandle />
      </span>
    </Link>
  )
}

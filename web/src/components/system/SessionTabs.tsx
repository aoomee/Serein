import { Tabs, type TabsProps } from 'antd'
import clsx from 'clsx'

import { tabItem } from './tabItem'

/** 可关闭的多开标签 */
export default function SessionTabs({
  className,
  ...props
}: Omit<TabsProps, 'type' | 'classNames' | 'more'>) {
  return (
    <Tabs
      type="editable-card"
      // 缺省为悬停展开，触屏选中后不会收起
      more={{ trigger: ['click'] }}
      className={clsx('serein-pill-tabs', className)}
      classNames={{
        header:
          'm-0 before:border-none [&_.ant-tabs-nav-add]:rounded-full [&_.ant-tabs-nav-add]:border-none',
        item: tabItem,
        remove: 'ms-1.5 -me-1 text-[0.625rem] text-text-tertiary hover:text-text-primary',
      }}
      {...props}
    />
  )
}

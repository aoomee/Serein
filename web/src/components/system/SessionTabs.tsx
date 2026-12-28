import { Tabs, type TabsProps } from 'antd'

import { tabItem } from './tabItem'

/** 可关闭的多开悬浮胶囊标签 */
export default function SessionTabs(props: Omit<TabsProps, 'type' | 'classNames' | 'more'>) {
  return (
    <Tabs
      type="editable-card"
      // 缺省为悬停展开，触屏选中后不会收起
      more={{ trigger: ['click'] }}
      classNames={{
        header:
          'm-0 before:border-none [&_.ant-tabs-nav-add]:rounded-full [&_.ant-tabs-nav-add]:border-none',
        item: `${tabItem} text-text-secondary not-has-[[aria-selected=true]]:bg-bg-glass not-has-[[aria-selected=true]]:hover:bg-bg-elevated`,
        remove: 'ms-1.5 -me-1 text-[0.625rem] text-text-tertiary hover:text-text-primary',
      }}
      {...props}
    />
  )
}

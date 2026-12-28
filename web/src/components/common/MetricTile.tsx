import clsx from 'clsx'
import type { ComponentProps, ReactNode } from 'react'

interface MetricTileProps extends Omit<ComponentProps<'button'>, 'value'> {
  label: string
  value: ReactNode
  /** 数值下面的一行，不换行 */
  note: ReactNode
  /** 名称右侧 */
  extra?: ReactNode
  active?: boolean
}

/** 指标块，等宽排列，传入 onClick 或作为下拉触发元素时可点击 */
export default function MetricTile({
  label,
  value,
  note,
  extra,
  active,
  className,
  ...props
}: MetricTileProps) {
  const Root = (props.onClick ? 'button' : 'div') as 'button'

  return (
    <Root
      type={props.onClick && 'button'}
      className={clsx(
        'flex min-w-0 flex-col gap-0.5 rounded-xl px-3 py-2.5 text-start transition-all',
        active
          ? 'bg-brand-subtle ring-1 ring-border-strong'
          : 'bg-bg-subtle/75 ring-1 ring-border-default/70',
        props.onClick && 'cursor-pointer',
        props.onClick && !active && 'hover:bg-bg-subtle hover:ring-border-strong',
        className,
      )}
      {...props}
    >
      <span className="flex w-full items-center justify-between gap-2">
        <span
          className={clsx('text-xs font-medium', active ? 'text-brand' : 'text-text-secondary')}
        >
          {label}
        </span>
        {extra}
      </span>
      <span className="text-xl font-semibold tracking-tight whitespace-nowrap tabular-nums">
        {value}
      </span>
      <span className="text-xs whitespace-nowrap text-text-tertiary tabular-nums">{note}</span>
    </Root>
  )
}

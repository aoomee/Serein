import { LineChart } from 'echarts/charts'
import {
  DataZoomComponent,
  GridComponent,
  LegendComponent,
  MarkPointComponent,
  TooltipComponent,
} from 'echarts/components'
import { init, use as register, type ECharts, type EChartsCoreOption } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { useEffect, useRef } from 'react'

import { usePx } from '@/design/scale'
import { useRetained } from '@/hooks/useRetained'
import { useThemeStore } from '@/stores'

register([
  CanvasRenderer,
  LineChart,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DataZoomComponent,
  MarkPointComponent,
])

export interface EChartProps {
  /** 图例、网格和折线的外观已统一，要图例时传 legend: {} */
  option: EChartsCoreOption
  /** 须给高度，如 h-75 */
  className?: string
  onEvents?: Record<string, (params: any) => void>
}

const colors = {
  light: ['#2f60f5', '#0d9488', '#6d5dfc', '#d97706'],
  dark: ['#7ca2ff', '#3ed0bf', '#a799ff', '#fbbf24'],
}

const lineColors = { light: '#e4e8f1', dark: '#263248' }
const labelColors = { light: '#7d899e', dark: '#98a6be' }

const themeName = (dark: boolean) => (dark ? 'dark' : 'default')

/** replaceMerge 只沿用 id 相同的系列，没有 id 会每次重放入场动画 */
const withIds = (series: any): any[] =>
  [series ?? []].flat().map((item, i) => ({ id: `${i}-${item.name ?? ''}`, ...item }))

/** 补上统一的外观，option 里写了的优先 */
function withDefaults(option: Record<string, any>, dark: boolean, px: (value: number) => number) {
  const { legend, grid, xAxis, yAxis, series } = option
  // 坐标轴不继承全局字号
  const mode = dark ? 'dark' : 'light'
  const axisLabel = { fontSize: px(12), color: labelColors[mode] }

  return {
    backgroundColor: 'transparent',
    color: colors[mode],
    textStyle: {
      fontSize: px(12),
      fontFamily:
        "ui-rounded, 'SF Pro Rounded', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif",
    },
    ...option,
    ...(legend && {
      legend: {
        top: 0,
        right: 0,
        icon: 'roundRect',
        itemWidth: px(12),
        itemHeight: px(4),
        itemGap: px(14),
        ...(dark && { inactiveColor: '#52525b' }),
        ...legend,
      },
    }),
    ...(xAxis && {
      grid: {
        left: px(4),
        right: px(12),
        top: px(38),
        bottom: 0,
        outerBoundsMode: 'same',
        ...grid,
      },
      xAxis: {
        axisLine: { lineStyle: { color: lineColors[mode] } },
        axisTick: { show: false },
        ...xAxis,
        axisLabel: { ...axisLabel, ...xAxis.axisLabel },
      },
      yAxis: [yAxis].flat().map((axis) => ({
        ...axis,
        axisLabel: { ...axisLabel, ...axis.axisLabel },
        splitLine: { lineStyle: { color: lineColors[mode], type: 'dashed' }, ...axis.splitLine },
      })),
    }),
    series: withIds(series).map((item) =>
      item.type === 'line'
        ? { showSymbol: false, ...item, lineStyle: { width: 2, ...item.lineStyle } }
        : item,
    ),
  }
}

export default function Chart({ option, className, onEvents }: EChartProps) {
  const container = useRef<HTMLDivElement>(null)
  const chart = useRef<ECharts>(undefined)
  const dark = useThemeStore((state) => state.darkMode)
  const px = usePx()
  const theme = useRef(dark)
  const applied = useRef<{ option: EChartsCoreOption; px: typeof px }>(undefined)

  useRetained(() => {
    chart.current = init(container.current, themeName(dark))
    return () => chart.current!.dispose()
  })

  useEffect(() => {
    const instance = chart.current!
    const themeChanged = theme.current !== dark
    // 标签页重新显示时内容未变，重写会丢失缩放范围
    const last = applied.current
    if (!themeChanged && last?.option === option && last.px === px) return
    applied.current = { option, px }
    // setTheme 会还原成首次的 option，须整份重写
    if (themeChanged) instance.setTheme(themeName(dark))
    theme.current = dark
    instance.setOption(withDefaults(option, dark, px), {
      notMerge: themeChanged,
      replaceMerge: ['series'],
    })
  }, [option, dark, px])

  useEffect(() => {
    const instance = chart.current!
    const events = Object.entries(onEvents ?? {})
    for (const [name, handler] of events) instance.on(name, handler)
    return () => {
      for (const [name, handler] of events) instance.off(name, handler)
    }
  }, [onEvents])

  useEffect(() => {
    const el = container.current!
    const observer = new ResizeObserver(() => {
      const instance = chart.current!
      const { clientWidth, clientHeight } = el
      // 隐藏时宽度为 0；开始观察时的首次回调尺寸未变，不打断入场动画
      if (!clientWidth) return
      if (clientWidth !== instance.getWidth() || clientHeight !== instance.getHeight()) {
        instance.resize()
      }
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return <div ref={container} className={className} />
}

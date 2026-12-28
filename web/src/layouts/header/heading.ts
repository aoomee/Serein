import { createContext } from 'react'

// 仅打开首页时复用标签栏空间，多标签或窄屏时标题留在页面内。
export const HeadingSlot = createContext<HTMLDivElement | null>(null)

import { theme, type ThemeConfig } from 'antd'

import { useScale } from './scale'

type Algorithm = Extract<ThemeConfig['algorithm'], (...args: never[]) => unknown>

/** 尺寸在缺省值上等比放大，改 fontSize 等种子值会按另一套公式推导，比例会走样 */
const enlarge =
  (px: (value: number) => number): Algorithm =>
  (_seed, map) => {
    const token = Object.fromEntries(
      Object.entries(map!).map(([key, value]) => [
        key,
        typeof value === 'number' &&
        /^(font|size(?!Step|Unit)|controlHeight|borderRadius)/.test(key)
          ? px(value)
          : value,
      ]),
    ) as NonNullable<typeof map>
    return { ...token, lineHeight: px(22) / px(14) }
  }

/** 与 styles/theme.css 中的语义颜色一致 */
const palettes = {
  light: {
    text: ['#141c2b', '#556075', '#7d899e', '#a5b0c2'],
    placeholder: '#7d899e',
    layout: '#f3f5f8',
    tray: '#eaedf4',
    card: '#ffffff',
    popup: '#ffffff',
    hover: '#eef1f7',
    header: '#f4f6fa',
    border: '#dce2ee',
    line: '#e8ecf4',
    // 依次为常态、悬停、按下
    primary: ['#2f60f5', '#2550d9', '#1e43bd'],
    primaryText: '#ffffff',
    brand: '#2f60f5',
    brandHover: '#2550d9',
    selected: '#e8efff',
    selectedHover: '#dde7ff',
    track: '#e7ebf4',
    // 依次为色块、文字、浅底
    success: ['#16a34a', '#15803d', '#e9f9ef'],
    warning: ['#d97706', '#b45309', '#fef4e4'],
    error: ['#dc2626', '#b91c1c', '#feeeee'],
    info: '#2563eb',
    tooltip: '#141c2b',
  },
  dark: {
    text: ['#f0f4ff', '#98a6be', '#6a7891', '#4d5a73'],
    placeholder: '#7a88a0',
    layout: '#0c111b',
    tray: '#131a29',
    card: '#1b2436',
    popup: '#1f293d',
    hover: '#25324b',
    header: '#172030',
    border: '#2d3a54',
    line: '#263248',
    primary: ['#7ca2ff', '#a1bcff', '#6790fa'],
    primaryText: '#101726',
    brand: '#7ca2ff',
    brandHover: '#a1bcff',
    selected: '#223356',
    selectedHover: '#2a3e66',
    track: '#27344d',
    success: ['#22c55e', '#4ade80', '#112b1d'],
    warning: ['#f59e0b', '#fbbf24', '#30220d'],
    error: ['#ef4444', '#f87171', '#331618'],
    info: '#60a5fa',
    tooltip: '#243047',
  },
}

/** 写回种子色，深色算法会改动它们 */
const exact =
  (c: (typeof palettes)['light']): Algorithm =>
  (_seed, map) => ({
    ...map!,
    colorPrimary: c.primary[0]!,
    colorLink: c.brand,
    colorInfo: c.info,
    colorSuccess: c.success[0]!,
    colorWarning: c.warning[0]!,
    colorError: c.error[0]!,
  })

/** 标签的预设色，与状态色一致 */
const tagColors = (name: string, [solid, text, bg]: string[]) => ({
  [name]: solid,
  [`${name}1`]: bg,
  [`${name}-1`]: bg,
  [`${name}3`]: bg,
  [`${name}-3`]: bg,
  [`${name}6`]: text,
  [`${name}-6`]: text,
  [`${name}7`]: text,
  [`${name}-7`]: text,
})

const buildTheme = (dark: boolean, scale: number): ThemeConfig => {
  const px = (value: number) => Math.round(value * scale)
  const c = dark ? palettes.dark : palettes.light
  const [text, textSecondary, textTertiary, textDisabled] = c.text

  return {
    // 嵌套使用时不混入外层的 token
    inherit: false,
    algorithm: [dark ? theme.darkAlgorithm : theme.defaultAlgorithm, enlarge(px), exact(c)],
    token: {
      controlPaddingHorizontal: px(14),
      controlPaddingHorizontalSM: px(10),
      borderRadius: px(18),
      borderRadiusLG: px(24),
      borderRadiusSM: px(12),
      borderRadiusXS: px(10),
      fontFamily:
        "ui-rounded, 'SF Pro Rounded', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', system-ui, -apple-system, sans-serif",
      fontFamilyCode: "'JetBrains Mono Variable', ui-monospace, 'SF Mono', 'Consolas', monospace",
      colorPrimary: c.primary[0],
      colorPrimaryHover: c.primary[1],
      colorPrimaryActive: c.primary[2],
      colorPrimaryBg: c.selected,
      colorPrimaryBgHover: c.selectedHover,
      colorPrimaryText: c.brand,
      colorPrimaryTextHover: c.brandHover,
      colorLink: c.brand,
      colorLinkHover: c.brandHover,
      colorLinkActive: c.brandHover,
      colorInfo: c.info,
      colorSuccess: c.success[0],
      colorSuccessBg: c.success[2],
      colorWarning: c.warning[0],
      colorWarningBg: c.warning[2],
      colorError: c.error[0],
      colorErrorBg: c.error[2],
      ...tagColors('green', c.success),
      ...tagColors('orange', c.warning),
      ...tagColors('red', c.error),
      colorText: text,
      colorTextSecondary: textSecondary,
      colorTextTertiary: textTertiary,
      colorTextQuaternary: textDisabled,
      colorTextPlaceholder: c.placeholder,
      colorTextDescription: textSecondary,
      colorBgLayout: c.layout,
      colorBgContainer: c.card,
      colorBgElevated: c.popup,
      colorBgSpotlight: c.tooltip,
      colorFillAlter: c.header,
      colorBorder: c.border,
      colorBorderSecondary: c.line,
      colorSplit: c.line,
      controlItemBgHover: c.hover,
      controlItemBgActive: c.selected,
      controlItemBgActiveHover: c.selectedHover,
      boxShadowSecondary: dark
        ? `0 0 0 1px rgb(255 255 255 / 0.08), 0 16px 40px rgb(0 0 0 / 0.58)`
        : `0 10px 30px -6px rgb(15 23 42 / 0.1), 0 2px 8px rgb(15 23 42 / 0.045)`,
    },
    components: {
      Button: {
        borderRadius: px(999),
        borderRadiusLG: px(999),
        borderRadiusSM: px(999),
        defaultShadow: 'none',
        primaryShadow: dark
          ? '0 4px 12px -2px rgb(124 162 255 / 0.24)'
          : '0 4px 12px -2px rgb(47 96 245 / 0.28)',
        dangerShadow: 'none',
        primaryColor: c.primaryText,
        ...(dark && { colorError: '#dc2626' }),
        defaultBg: dark ? '#202b40' : '#f4f6fa',
        defaultBorderColor: 'transparent',
        defaultHoverBg: c.hover,
        defaultHoverColor: text,
        defaultHoverBorderColor: 'transparent',
        defaultActiveColor: text,
        defaultActiveBorderColor: 'transparent',
      },
      Input: {
        borderRadius: px(18),
        borderRadiusLG: px(22),
        colorBgContainer: dark ? '#151d2d' : '#f4f6fa',
        hoverBg: dark ? '#192336' : '#eff2f8',
        activeBg: c.card,
        activeShadow: dark
          ? '0 0 0 3px rgb(124 162 255 / 0.18)'
          : '0 0 0 3px rgb(47 96 245 / 0.12)',
      },
      InputNumber: {
        borderRadius: px(18),
        borderRadiusLG: px(22),
        colorBgContainer: dark ? '#151d2d' : '#f4f6fa',
        hoverBg: dark ? '#192336' : '#eff2f8',
        activeBg: c.card,
      },
      Select: {
        borderRadius: px(999),
        borderRadiusLG: px(999),
        borderRadiusSM: px(999),
        selectorBg: dark ? '#151d2d' : '#f4f6fa',
        optionSelectedBg: c.selected,
        optionSelectedFontWeight: 500,
      },
      Progress: {
        defaultColor: c.brand,
        remainingColor: c.track,
        circleTextFontSize: `${px(14)}px`,
      },
      Layout: { headerHeight: px(52), siderBg: 'transparent', lightSiderBg: 'transparent' },

      Card: {
        borderRadiusLG: px(28),
        headerHeight: px(48),
        headerPadding: px(18),
        bodyPadding: px(18),
        boxShadowTertiary: dark
          ? '0 0 0 1px rgb(255 255 255 / 0.055), 0 4px 20px -4px rgb(0 0 0 / 0.42)'
          : '0 2px 12px -2px rgb(15 23 42 / 0.045), 0 1px 2px 0 rgb(15 23 42 / 0.03), 0 0 0 1px rgb(15 23 42 / 0.03)',
      },
      Modal: {
        borderRadiusLG: px(32),
        headerBg: c.popup,
        contentBg: c.popup,
      },

      Menu: {
        iconSize: px(17),
        itemHeight: px(36),
        itemMarginBlock: px(0),
        itemMarginInline: px(0),
        itemBorderRadius: px(999),
        collapsedWidth: px(48),
        itemBg: 'transparent',
        itemColor: textSecondary,
        itemHoverBg: c.hover,
        itemHoverColor: text,
        itemSelectedBg: c.brand,
        itemSelectedColor: c.primaryText,
      },
      Table: {
        borderRadius: px(22),
        cellPaddingBlock: px(8),
        headerBg: c.header,
        headerColor: textSecondary,
        headerSplitColor: 'transparent',
        rowHoverBg: c.hover,
        headerSortActiveBg: c.header,
        fixedHeaderSortActiveBg: c.header,
        headerSortHoverBg: c.hover,
        bodySortBg: c.card,
      },
      Tag: {
        borderRadiusSM: px(999),
        colorSuccess: c.success[1],
        colorWarning: c.warning[1],
        colorError: c.error[1],
      },
      Collapse: { borderRadiusLG: px(22), colorBorder: c.line, headerBg: c.card },
      Statistic: { contentFontSize: px(18) },
      Tabs: {
        titleFontSizeLG: px(14),
        horizontalItemPaddingLG: `${px(10)}px 0`,
        horizontalItemGutter: px(24),
        itemSelectedColor: c.brand,
        itemHoverColor: text,
        inkBarColor: c.brand,
        cardHeight: px(34),
        cardGutter: px(4),
        marginSM: px(6),
        colorBgContainer: c.card,
      },
      Pagination: {
        borderRadius: px(999),
        colorPrimary: c.brand,
        colorPrimaryHover: c.brandHover,
      },
      Segmented: {
        borderRadius: px(999),
        borderRadiusSM: px(999),
        trackBg: c.tray,
        trackPadding: px(4),
        itemSelectedBg: c.card,
        itemColor: textSecondary,
        itemHoverColor: text,
        itemSelectedColor: c.brand,
      },
      Checkbox: { colorWhite: c.primaryText, borderRadiusSM: px(6) },
      Radio: {
        colorWhite: c.primaryText,
        buttonSolidCheckedColor: c.primaryText,
        buttonCheckedBg: c.selected,
        buttonColor: textSecondary,
        colorPrimary: c.brand,
        colorPrimaryHover: c.brandHover,
        colorPrimaryActive: c.brandHover,
      },
      Switch: {
        colorTextLightSolid: c.primaryText,
        colorPrimary: c.brand,
        colorPrimaryHover: c.brandHover,
        handleBg: '#ffffff',
      },
      Alert: {
        borderRadiusLG: px(22),
        colorInfo: textTertiary,
        colorInfoBg: c.card,
        colorInfoBorder: 'transparent',
      },
    },
  }
}

const themes = new Map<string, ThemeConfig>()

/** 返回值引用稳定 */
export function useAntdTheme(dark: boolean) {
  const scale = useScale()
  const key = `${dark}-${scale}`
  if (!themes.has(key)) themes.set(key, buildTheme(dark, scale))
  return themes.get(key)!
}

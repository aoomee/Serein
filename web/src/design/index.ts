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
    text: ['#18243b', '#53627b', '#6a7991', '#9aa9bf'],
    placeholder: '#6a7991',
    layout: '#f2f5fa',
    card: '#ffffff',
    popup: '#ffffff',
    hover: '#f2f2f5',
    header: '#f7f7fa',
    border: '#d8d8e0',
    line: '#e8edf6',
    // 依次为常态、悬停、按下
    primary: ['#345de3', '#2c4dcc', '#2341ad'],
    primaryText: '#ffffff',
    brand: '#345de3',
    brandHover: '#294bbb',
    selected: '#ebf1ff',
    selectedHover: '#e5e5eb',
    track: '#e9eef8',
    // 依次为色块、文字、浅底
    success: ['#16a34a', '#15803d', '#ecfdf3'],
    warning: ['#d97706', '#b45309', '#fffbeb'],
    error: ['#dc2626', '#b91c1c', '#fef2f2'],
    info: '#2563eb',
    tooltip: '#18243b',
  },
  dark: {
    text: ['#eff4ff', '#9aa9bf', '#6a7991', '#53627b'],
    placeholder: '#94949f',
    layout: '#0e1421',
    card: '#171f30',
    popup: '#1c273a',
    hover: '#23314a',
    header: '#1c273a',
    border: '#32323d',
    line: '#29354b',
    primary: ['#89a9ff', '#aec3ff', '#769aff'],
    primaryText: '#18243b',
    brand: '#89a9ff',
    brandHover: '#ffffff',
    selected: '#253656',
    selectedHover: '#2c2c36',
    track: '#2c3950',
    success: ['#22c55e', '#4ade80', '#0f291a'],
    warning: ['#f59e0b', '#fbbf24', '#2d200b'],
    error: ['#ef4444', '#f87171', '#2f1414'],
    info: '#60a5fa',
    tooltip: '#27272f',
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
      controlPaddingHorizontal: px(12),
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
        ? `0 0 0 1px rgb(255 255 255 / 0.06), 0 14px 36px rgb(0 0 0 / 0.55)`
        : `0 8px 28px -4px rgb(0 0 0 / 0.08), 0 2px 8px rgb(0 0 0 / 0.04)`,
    },
    components: {
      Button: {
        borderRadius: px(999),
        borderRadiusLG: px(999),
        borderRadiusSM: px(999),
        defaultShadow: 'none',
        primaryShadow: 'none',
        dangerShadow: 'none',
        primaryColor: c.primaryText,
        ...(dark && { colorError: '#dc2626' }),
        defaultHoverBg: c.hover,
        defaultHoverColor: text,
        defaultHoverBorderColor: c.border,
        defaultActiveColor: text,
        defaultActiveBorderColor: c.border,
      },
      Input: {
        borderRadius: px(18),
        borderRadiusLG: px(20),
        activeShadow: dark ? '0 0 0 2px rgb(255 255 255 / 0.12)' : '0 0 0 2px rgb(17 17 20 / 0.08)',
      },
      Select: {
        borderRadius: px(18),
        borderRadiusLG: px(20),
        optionSelectedBg: dark ? c.selected : '#f0f0f4',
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
        headerHeight: px(50),
        headerPadding: px(18),
        bodyPadding: px(18),
        boxShadowTertiary: dark
          ? '0 0 0 1px rgb(255 255 255 / 0.05), 0 4px 18px -4px rgb(0 0 0 / 0.38)'
          : '0 2px 12px -2px rgb(0 0 0 / 0.035), 0 1px 2px 0 rgb(0 0 0 / 0.02)',
      },
      Modal: {
        borderRadiusLG: px(32),
        headerBg: c.popup,
        contentBg: c.popup,
      },

      Menu: {
        iconSize: px(17),
        itemHeight: px(38),
        itemMarginBlock: px(0),
        itemMarginInline: px(0),
        itemBorderRadius: px(999),
        collapsedWidth: px(48),
        itemBg: 'transparent',
        itemColor: textSecondary,
        itemHoverBg: c.hover,
        itemHoverColor: text,
        itemSelectedBg: c.selected,
        itemSelectedColor: c.brand,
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
        itemHoverColor: c.brandHover,
        inkBarColor: c.brand,
        cardHeight: px(34),
        cardGutter: px(6),
        marginSM: px(6),
        colorBgContainer: c.popup,
      },
      Pagination: {
        borderRadius: px(999),
        colorPrimary: c.brand,
        colorPrimaryHover: c.brandHover,
      },
      Segmented: {
        borderRadius: px(999),
        borderRadiusSM: px(999),
        trackBg: dark ? '#202b40' : '#f2f5fa',
        trackPadding: px(3),
        itemSelectedBg: dark ? '#33425c' : '#ffffff',
        itemColor: textSecondary,
        itemSelectedColor: c.brand,
      },
      Checkbox: { colorWhite: c.primaryText, borderRadiusSM: px(5) },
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

import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import type { ThemeConfig as AntdThemeConfig } from 'ant-design-vue/es/config-provider/context'

export type ThemeName = 'swiss' | 'google'

export interface DesignTheme {
  name: ThemeName
  label: string
  shortLabel: string
  description: string
  swatchColor: string
  primaryColor: string
  secondaryColor: string
  accentColor: string
  backgroundColor: string
  surfaceColor: string
  subtleColor: string
  textColor: string
  textSecondaryColor: string
  textMutedColor: string
  borderColor: string
  borderStrongColor: string
  shadowColor: string
  lightColor: string
  lightAccentColor: string
  radiusBase: number
  radiusCard: number
  radiusControl: number
}

export const DEFAULT_THEME_NAME: ThemeName = 'swiss'

export const themes: DesignTheme[] = [
  {
    name: 'swiss',
    label: '瑞士精密网格',
    shortLabel: '瑞士网格',
    description: '顶栏导航 · 1px 发丝线网格 · 炭墨与国际朱红',
    swatchColor: '#D9381E',
    primaryColor: '#141413',
    secondaryColor: '#2E2E2B',
    accentColor: '#D9381E',
    backgroundColor: '#F5F5F2',
    surfaceColor: '#FFFFFF',
    subtleColor: '#EFEFEB',
    textColor: '#141413',
    textSecondaryColor: '#5C5C57',
    textMutedColor: '#8C8C85',
    borderColor: '#E2E2DC',
    borderStrongColor: '#C9C9C0',
    shadowColor: 'rgba(20, 20, 19, 0.06)',
    lightColor: '#FFFFFF',
    lightAccentColor: '#FDECE8',
    radiusBase: 2,
    radiusCard: 2,
    radiusControl: 2,
  },
  {
    name: 'google',
    label: '谷歌 Material 3',
    shortLabel: '谷歌 M3',
    description: '雾蓝外框 · Extended FAB · 药丸导航与 Tonal 层级',
    swatchColor: '#0B57D0',
    primaryColor: '#0B57D0',
    secondaryColor: '#0842A0',
    accentColor: '#1A73E8',
    backgroundColor: '#F0F4F9',
    surfaceColor: '#FFFFFF',
    subtleColor: '#F8FAFD',
    textColor: '#1F1F1F',
    textSecondaryColor: '#444746',
    textMutedColor: '#747775',
    borderColor: '#E1E3E1',
    borderStrongColor: '#C4C7C5',
    shadowColor: 'rgba(11, 87, 208, 0.12)',
    lightColor: '#FFFFFF',
    lightAccentColor: '#D3E3FD',
    radiusBase: 12,
    radiusCard: 20,
    radiusControl: 10,
  },
]

const THEME_STORAGE_KEY = 'infra_market_theme'
const LEGACY_THEME_KEY = 'theme'
const COOKIE_MAX_AGE_SECONDS = 31536000

const isValidThemeName = (value: string | null | undefined): value is ThemeName => {
  return value === 'swiss' || value === 'google'
}

const readCookieTheme = (): string | null => {
  const cookies = document.cookie.split(';')
  for (const cookie of cookies) {
    const [rawName, rawValue] = cookie.trim().split('=')
    if (rawName === THEME_STORAGE_KEY || rawName === LEGACY_THEME_KEY) {
      return rawValue || null
    }
  }
  return null
}

const persistTheme = (themeName: ThemeName) => {
  localStorage.setItem(THEME_STORAGE_KEY, themeName)
  localStorage.removeItem(LEGACY_THEME_KEY)
  document.cookie = `${THEME_STORAGE_KEY}=${themeName};path=/;max-age=${COOKIE_MAX_AGE_SECONDS}`
}

export const useThemeStore = defineStore('theme', () => {
  const currentTheme = ref<ThemeName>(DEFAULT_THEME_NAME)

  const currentThemeConfig = computed<DesignTheme>(() => {
    return themes.find(theme => theme.name === currentTheme.value) || themes[0]
  })

  const isSwiss = computed(() => currentTheme.value === 'swiss')
  const isGoogle = computed(() => currentTheme.value === 'google')

  const antdTheme = computed<AntdThemeConfig>(() => {
    const cfg = currentThemeConfig.value
    const swissMode = cfg.name === 'swiss'
    return {
      token: {
        colorPrimary: swissMode ? cfg.accentColor : cfg.primaryColor,
        colorInfo: swissMode ? '#1D4ED8' : '#1A73E8',
        colorInfoBg: swissMode ? '#EAF0FF' : '#E8F0FE',
        colorInfoBorder: swissMode ? '#C7D7FE' : '#C2D9FB',
        colorSuccess: swissMode ? '#0D8A5E' : '#137333',
        colorSuccessBg: swissMode ? '#E6F5EF' : '#E6F4EA',
        colorSuccessBorder: swissMode ? '#B7E4D3' : '#C4E7CE',
        colorSuccessText: swissMode ? '#0D8A5E' : '#137333',
        colorWarning: swissMode ? '#B4690E' : '#B06000',
        colorWarningBg: swissMode ? '#FDF3E3' : '#FEF7E0',
        colorWarningBorder: swissMode ? '#F2D6A2' : '#FCE29F',
        colorError: swissMode ? '#D9381E' : '#C5221F',
        colorErrorBg: swissMode ? '#FDECE8' : '#FCE8E6',
        colorErrorBorder: swissMode ? '#F6C6BC' : '#F6C7C3',
        colorText: cfg.textColor,
        colorTextSecondary: cfg.textSecondaryColor,
        colorTextTertiary: cfg.textMutedColor,
        colorBorder: cfg.borderStrongColor,
        colorBorderSecondary: cfg.borderColor,
        colorBgContainer: cfg.surfaceColor,
        colorBgLayout: cfg.backgroundColor,
        borderRadius: cfg.radiusControl,
        borderRadiusLG: cfg.radiusCard,
        borderRadiusSM: swissMode ? 2 : 8,
        fontFamily: swissMode
          ? "'Inter', 'Plus Jakarta Sans', 'Noto Sans SC', 'PingFang SC', -apple-system, BlinkMacSystemFont, sans-serif"
          : "'Plus Jakarta Sans', 'Noto Sans SC', 'PingFang SC', -apple-system, BlinkMacSystemFont, sans-serif",
      },
      components: {
        Button: {
          borderRadius: swissMode ? 2 : 999,
          controlHeight: 34,
          primaryShadow: 'none',
        },
        Card: {
          borderRadiusLG: cfg.radiusCard,
          colorBorderSecondary: cfg.borderColor,
        },
        Input: {
          borderRadius: swissMode ? 2 : 10,
          controlHeight: 36,
        },
        Select: {
          borderRadius: swissMode ? 2 : 10,
          controlHeight: 36,
        },
        Table: {
          borderRadius: swissMode ? 0 : 14,
          headerBg: swissMode ? '#F5F5F2' : '#F8FAFD',
          headerColor: cfg.textSecondaryColor,
          rowHoverBg: swissMode ? '#FAFAF7' : '#F3F7FE',
          borderColor: cfg.borderColor,
        },
        Modal: {
          borderRadiusLG: swissMode ? 2 : 24,
        },
        Tag: {
          borderRadiusSM: swissMode ? 2 : 8,
        },
      },
    }
  })

  const getCurrentThemeConfig = (): DesignTheme => currentThemeConfig.value

  const applyTheme = (themeName: ThemeName) => {
    const theme = themes.find(t => t.name === themeName) || themes[0]
    const root = document.documentElement

    // 同步新令牌与兼容变量，确保业务组件零割裂
    root.dataset.theme = theme.name
    document.body.dataset.theme = theme.name

    root.style.setProperty('--primary-color', theme.name === 'swiss' ? theme.accentColor : theme.primaryColor)
    root.style.setProperty('--secondary-color', theme.secondaryColor)
    root.style.setProperty('--accent-color', theme.accentColor)
    root.style.setProperty('--background-color', theme.backgroundColor)
    root.style.setProperty('--surface-color', theme.surfaceColor)
    root.style.setProperty('--subtle-color', theme.subtleColor)
    root.style.setProperty('--text-color', theme.textColor)
    root.style.setProperty('--text-secondary', theme.textSecondaryColor)
    root.style.setProperty('--text-muted', theme.textMutedColor)
    root.style.setProperty('--border-color', theme.borderColor)
    root.style.setProperty('--border-strong', theme.borderStrongColor)
    root.style.setProperty('--shadow-color', theme.shadowColor)
    root.style.setProperty('--light-color', theme.lightColor)
    root.style.setProperty('--light-accent-color', theme.lightAccentColor)

    root.classList.remove('theme-swiss', 'theme-google', 'theme-default', 'theme-purple', 'theme-green', 'theme-orange', 'theme-red')
    document.body.classList.remove('theme-swiss', 'theme-google', 'theme-default', 'theme-purple', 'theme-green', 'theme-orange', 'theme-red')
    root.classList.add(`theme-${theme.name}`)
    document.body.classList.add(`theme-${theme.name}`)
  }

  const setTheme = (themeName: ThemeName) => {
    if (!isValidThemeName(themeName)) return
    currentTheme.value = themeName
    persistTheme(themeName)
    applyTheme(themeName)
  }

  const toggleTheme = () => {
    setTheme(currentTheme.value === 'swiss' ? 'google' : 'swiss')
  }

  const initializeTheme = () => {
    const stored = localStorage.getItem(THEME_STORAGE_KEY) || readCookieTheme()
    const resolved: ThemeName = isValidThemeName(stored) ? stored : DEFAULT_THEME_NAME
    currentTheme.value = resolved
    persistTheme(resolved)
    applyTheme(resolved)
  }

  watch(currentTheme, (newTheme) => {
    applyTheme(newTheme)
  })

  return {
    currentTheme,
    themes,
    currentThemeConfig,
    isSwiss,
    isGoogle,
    antdTheme,
    getCurrentThemeConfig,
    setTheme,
    toggleTheme,
    applyTheme,
    initializeTheme,
  }
})

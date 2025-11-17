"use client"

import { getThemeFromCSS, type ThemeKey } from "@/lib/theme-utils"
import { setThemeCookie } from "@/lib/cookie-utils"
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState } from "react"
import { ConfigProvider } from "antd"

type ThemeOption = { label: string; value: ThemeKey }

const THEME_OPTIONS: ThemeOption[] = [
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" },
  { label: "Sunset", value: "sunset" }
]

interface ThemeContextValue {
  themeKey: ThemeKey
  setThemeKey: (value: ThemeKey) => void
  options: ThemeOption[]
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export default function ThemeProvider({
  children,
  _defaultThemeKey
}: {
  children: React.ReactNode
  _defaultThemeKey: ThemeKey
}) {
  const [themeKey, setThemeKey] = useState<ThemeKey>(_defaultThemeKey)
  const [isMounted, setIsMounted] = useState(false)
  const [antdThemeConfig, setAntdThemeConfig] = useState(() => getThemeFromCSS(_defaultThemeKey))

  // Apply theme class synchronously before first render to prevent hydration mismatch
  useLayoutEffect(() => {
    if (typeof window === "undefined") return
    const initialTheme = themeKey
    // Ensure theme class is applied (script should have done this, but ensure it's correct)
    document.documentElement.classList.remove("light", "dark", "sunset")
    document.documentElement.classList.add(initialTheme)

    // Update theme config immediately to match the applied theme
    setAntdThemeConfig(getThemeFromCSS(initialTheme))

    if (initialTheme !== themeKey) {
      setThemeKey(initialTheme)
    }
    setIsMounted(true)
  }, [])

  // Apply theme and update cookie
  useEffect(() => {
    if (!isMounted) return
    document.documentElement.classList.remove("light", "dark", "sunset")
    document.documentElement.classList.add(themeKey)
    setThemeCookie(themeKey)

    setAntdThemeConfig(getThemeFromCSS(themeKey))
  }, [themeKey, isMounted])

  const mergedAntdTheme = useMemo(
    () => ({ ...antdThemeConfig, hashed: false, cssVar: true }),
    [antdThemeConfig]
  )

  return (
    <ThemeContext.Provider value={{ themeKey, setThemeKey, options: THEME_OPTIONS }}>
      <ConfigProvider
        theme={{
          components: {
            Button: {
              boxShadow: "none",
              defaultShadow: "none"
            }
          },
          ...mergedAntdTheme
        }}>
        {children}
      </ConfigProvider>
    </ThemeContext.Provider>
  )
}

export const useTheme = () => {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider")
  return ctx
}

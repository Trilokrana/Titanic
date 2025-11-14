import { theme as antdTheme, type ThemeConfig } from "antd"

export type ThemeKey = "light" | "dark" | "sunset"

const formatColorValue = (value: string): string => {
  const trimmed = value.trim()
  if (!trimmed) {
    return ""
  }

  if (trimmed.startsWith("#") || trimmed.startsWith("rgb")) {
    return trimmed
  }

  if (trimmed.includes(",")) {
    return `rgb(${trimmed})`
  }

  const segments = trimmed.split(/\s+/)
  if (segments.length === 3 && segments.every((segment) => !Number.isNaN(Number(segment)))) {
    return `rgb(${segments.join(", ")})`
  }

  return trimmed
}

/**
 * Reads CSS variables from the document root and converts them to Ant Design theme config
 */
export const getThemeFromCSS = (themeKey: ThemeKey): ThemeConfig => {
  if (typeof window === "undefined") {
    // Server-side: return theme-appropriate values based on themeKey
    const isDark = themeKey === "dark"
    const isSunset = themeKey === "sunset"

    if (isDark) {
      return {
        algorithm: [antdTheme.darkAlgorithm],
        token: {
          colorPrimary: "rgb(62, 79, 234)",
          colorBgBase: "#0c111d",
          colorTextBase: "rgba(255, 255, 255, 0.85)",
          colorBgContainer: "rgba(21, 26, 42, 1)",
          colorText: "rgba(255, 255, 255, 0.85)",
          colorBorder: "rgb(234, 236, 240)",
          borderRadius: 4
        }
      }
    }

    if (isSunset) {
      return {
        algorithm: [antdTheme.defaultAlgorithm],
        token: {
          colorPrimary: "rgb(250, 84, 28)",
          colorBgBase: "#fff7f1",
          colorTextBase: "#432818",
          colorBgContainer: "rgba(255, 247, 241, 1)",
          colorText: "rgba(78, 42, 18, 1)",
          colorBorder: "rgb(255, 204, 170)",
          borderRadius: 4
        },
        components: {
          Button: {
            colorPrimary: "#ff6f3c",
            colorPrimaryHover: "#ff7a45",
            colorPrimaryActive: "#d9480f"
          },
          Layout: {
            headerBg: "#fff0e6",
            bodyBg: "#fff7f1"
          }
        }
      }
    }

    // Light theme (default)
    return {
      algorithm: [antdTheme.defaultAlgorithm],
      token: {
        colorPrimary: "rgb(62, 79, 234)",
        colorBgBase: "rgba(255, 255, 255, 0.85)",
        colorTextBase: "#171717",
        colorBgContainer: "rgba(255, 255, 255, 1)",
        colorText: "rgba(52, 64, 84, 1)",
        colorBorder: "rgb(234, 236, 240)",
        borderRadius: 4
      }
    }
  }

  const root = document.documentElement
  const computedStyle = getComputedStyle(root)

  // Helper to get CSS variable value
  const getCSSVar = (varName: string): string => {
    return computedStyle.getPropertyValue(varName).trim()
  }

  const getColorVar = (varName: string): string => {
    return formatColorValue(getCSSVar(varName))
  }

  // Get theme tokens from CSS variables
  const colorPrimary = getColorVar("--color-primary") || "rgb(62, 79, 234)"
  const colorBgBase = getColorVar("--background") || "#ffffff"
  const colorTextBase = getColorVar("--foreground") || "#171717"
  const colorBgContainer = getColorVar("--color-cardBg") || "#ffffff"
  const colorText = getColorVar("--color-content") || "rgba(52, 64, 84, 1)"
  const colorBorder = getColorVar("--color-border-2") || "rgb(234, 236, 240)"
  const borderRadius = parseInt(getCSSVar("--antd-border-radius") || "4", 10)
  const colorInfo = getColorVar("--color-primary") || colorPrimary
  const colorSuccess = getColorVar("--color-success") || "rgb(82, 196, 26)"
  const colorWarning = getColorVar("--color-warning") || "rgb(250, 173, 20)"
  const colorError = getColorVar("--color-error") || "rgb(255, 77, 79)"

  // Determine algorithm based on theme
  const algorithm = themeKey === "dark" ? [antdTheme.darkAlgorithm] : [antdTheme.defaultAlgorithm]

  const baseConfig: ThemeConfig = {
    algorithm,
    token: {
      colorPrimary,
      colorBgBase,
      colorTextBase,
      colorBgContainer,
      colorText,
      colorBorder,
      borderRadius,
      colorInfo,
      colorSuccess,
      colorWarning,
      colorError
    }
  }

  // Add theme-specific component overrides
  if (themeKey === "sunset") {
    baseConfig.components = {
      Button: {
        colorPrimary: "#ff6f3c",
        colorPrimaryHover: "#ff7a45",
        colorPrimaryActive: "#d9480f"
      },
      Layout: {
        headerBg: "#fff0e6",
        bodyBg: "#fff7f1"
      }
    }
  }

  return baseConfig
}

/**
 * Custom token type for antd-style
 */
export interface CustomToken {
  colorPrimary: string
  colorSecondary: string
  colorContent: string
  colorCardBg: string
  colorBorder1: string
  colorBorder2: string
  background: string
  foreground: string
}

/**
 * Reads custom tokens from CSS variables
 */
export const getCustomTokenFromCSS = (themeKey?: ThemeKey): CustomToken => {
  if (typeof window === "undefined") {
    const key = themeKey ?? "light"

    if (key === "dark") {
      return {
        colorPrimary: "rgb(62, 79, 234)",
        colorSecondary: "rgb(12, 17, 29)",
        colorContent: "rgba(255, 255, 255, 0.85)",
        colorCardBg: "rgba(21, 26, 42, 1)",
        colorBorder1: "rgba(31, 36, 47)",
        colorBorder2: "rgb(234, 236, 240)",
        background: "#0c111d",
        foreground: "rgba(255, 255, 255, 0.85)"
      }
    }

    if (key === "sunset") {
      return {
        colorPrimary: "rgb(250, 84, 28)",
        colorSecondary: "rgb(255, 237, 213)",
        colorContent: "rgba(78, 42, 18, 1)",
        colorCardBg: "rgba(255, 247, 241, 1)",
        colorBorder1: "rgba(255, 187, 150, 1)",
        colorBorder2: "rgb(255, 204, 170)",
        background: "#fff7f1",
        foreground: "#432818"
      }
    }

    // Light theme (default)
    return {
      colorPrimary: "rgb(62, 79, 234)",
      colorSecondary: "rgb(240, 244, 248)",
      colorContent: "rgba(52, 64, 84, 1)",
      colorCardBg: "rgba(255, 255, 255, 1)",
      colorBorder1: "rgba(26, 39, 66, 0.059)",
      colorBorder2: "rgb(234, 236, 240)",
      background: "rgba(255, 255, 255, 0.85)",
      foreground: "#171717"
    }
  }

  const root = document.documentElement
  const computedStyle = getComputedStyle(root)

  const getCSSVar = (varName: string): string => {
    return computedStyle.getPropertyValue(varName).trim()
  }

  const getColorVar = (varName: string, fallback: string): string => {
    return formatColorValue(getCSSVar(varName)) || fallback
  }

  return {
    colorPrimary: getColorVar("--color-primary", "rgb(62, 79, 234)"),
    colorSecondary: getColorVar("--color-secondary", "rgb(240, 244, 248)"),
    colorContent: getColorVar("--color-content", "rgba(52, 64, 84, 1)"),
    colorCardBg: getColorVar("--color-cardBg", "rgba(255, 255, 255, 1)"),
    colorBorder1: getColorVar("--color-border-1", "rgba(26, 39, 66, 0.059)"),
    colorBorder2: getColorVar("--color-border-2", "rgb(234, 236, 240)"),
    background: getColorVar("--background", "#ffffff"),
    foreground: getColorVar("--foreground", "#171717")
  }
}

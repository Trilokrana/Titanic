import { theme as antdTheme, type ThemeConfig } from "antd"

export type ThemeKey = "light" | "dark" | "sunset"

export const getThemeFromCSS = (themeKey: ThemeKey): ThemeConfig => {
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
        borderRadius: 8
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
        borderRadius: 8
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
      borderRadius: 8
    }
  }
}

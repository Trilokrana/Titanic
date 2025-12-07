import { theme as antdTheme, type ThemeConfig } from "antd";

export type ThemeKey = "light" | "dark" | "sunset";

/**
 * Reads a CSS variable value from the document root
 * Falls back to a default value if the variable is not found or if running on server
 */
const getCSSVariable = (varName: string, fallback: string): string => {
  if (typeof window === "undefined") {
    return fallback;
  }

  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim();

  return value || fallback;
};

/**
 * Gets Ant Design theme configuration from CSS variables
 * This makes the theme system extensible - new themes can be added by just defining CSS variables
 */
export const getThemeFromCSS = (themeKey: ThemeKey): ThemeConfig => {
  const isDark = themeKey === "dark";
  const isSunset = themeKey === "sunset";

  // Read CSS variables with fallbacks to ensure it works even if variables aren't set
  // All values are read from CSS variables defined in globals.css
  const colorPrimary = getCSSVariable(
    "--color-primary",
    isSunset ? "rgb(250, 84, 28)" : "rgb(62, 79, 234)"
  );

  const colorBgBase = getCSSVariable(
    "--background",
    isDark ? "#0c111d" : isSunset ? "#fff7f1" : "rgba(255, 255, 255, 0.85)"
  );

  const colorTextBase = getCSSVariable(
    "--foreground",
    isDark ? "rgba(255, 255, 255, 0.85)" : isSunset ? "#432818" : "#171717"
  );

  const colorBgContainer = getCSSVariable(
    "--color-cardBg",
    isDark
      ? "rgba(21, 26, 42, 1)"
      : isSunset
        ? "rgba(255, 247, 241, 1)"
        : "rgba(255, 255, 255, 1)"
  );

  const colorText = getCSSVariable(
    "--color-content",
    isDark
      ? "rgba(255, 255, 255, 0.85)"
      : isSunset
        ? "rgba(78, 42, 18, 1)"
        : "rgba(52, 64, 84, 1)"
  );

  const colorBorder = getCSSVariable(
    "--color-border-2",
    isSunset ? "rgb(255, 204, 170)" : "rgb(234, 236, 240)"
  );

  // Use inherit to pick up the Euclid font from body (set via Next.js localFont className)
  // The CSS variable --font-euclid-circular is set by Next.js in layout.tsx
  const fontFamily = getCSSVariable("--font-euclid-circular", "inherit");

  if (isDark) {
    return {
      algorithm: [antdTheme.darkAlgorithm],
      token: {
        colorPrimary,
        colorBgBase,
        colorTextBase,
        colorBgContainer,
        colorText,
        colorBorder,
        borderRadius: 8,
        fontFamily,
      },
    };
  }

  if (isSunset) {
    return {
      algorithm: [antdTheme.defaultAlgorithm],
      token: {
        colorPrimary,
        colorBgBase,
        colorTextBase,
        colorBgContainer,
        colorText,
        colorBorder,
        borderRadius: 8,
        fontFamily,
      },
    };
  }

  // Light theme (default)
  return {
    algorithm: [antdTheme.defaultAlgorithm],
    token: {
      colorPrimary,
      colorBgBase,
      colorTextBase,
      colorBgContainer,
      colorText,
      colorBorder,
      borderRadius: 8,
      fontFamily,
    },
  };
};

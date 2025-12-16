"use client";

import { getThemeFromCSS, type ThemeKey } from "@/lib/theme-utils";
import { setThemeCookie } from "@/lib/cookie-utils";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { ConfigProvider } from "antd";
import { StyleProvider } from "@ant-design/cssinjs";

type ThemeOption = { label: string; value: ThemeKey };

const THEME_OPTIONS: ThemeOption[] = [
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" },
  { label: "Sunset", value: "sunset" },
];

interface ThemeContextValue {
  themeKey: ThemeKey;
  setThemeKey: (value: ThemeKey) => void;
  options: ThemeOption[];
  darkMode: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export default function ThemeProvider({
  children,
  _defaultThemeKey,
}: {
  children: React.ReactNode;
  _defaultThemeKey: ThemeKey;
}) {
  const [themeKey, setThemeKey] = useState<ThemeKey>(_defaultThemeKey);
  const [isMounted, setIsMounted] = useState(false);
  const [antdThemeConfig, setAntdThemeConfig] = useState(() =>
    getThemeFromCSS(_defaultThemeKey)
  );

  // Apply theme class synchronously before first render to prevent hydration mismatch
  useLayoutEffect(() => {
    if (typeof window === "undefined") return;
    const initialTheme = themeKey;
    // Ensure theme class is applied (script should have done this, but ensure it's correct)
    document.documentElement.classList.remove("light", "dark", "sunset");
    document.documentElement.classList.add(initialTheme);

    // Update theme config immediately to match the applied theme
    setAntdThemeConfig(getThemeFromCSS(initialTheme));

    if (initialTheme !== themeKey) {
      setThemeKey(initialTheme);
    }
    setIsMounted(true);
  }, []);

  // Apply theme and update cookie
  useEffect(() => {
    if (!isMounted) return;
    document.documentElement.classList.remove("light", "dark", "sunset");
    document.documentElement.classList.add(themeKey);
    setThemeCookie(themeKey);

    setAntdThemeConfig(getThemeFromCSS(themeKey));
  }, [themeKey, isMounted]);

  const mergedAntdTheme = useMemo(() => {
    // Merge theme config with component overrides
    // cssVar: true enables CSS variable support for Ant Design
    // hashed: false prevents class name hashing for better debugging
    return {
      ...antdThemeConfig,
      hashed: false,
      cssVar: true,
      components: {
        // Spread existing component config first so our overrides win
        ...antdThemeConfig.components,
        Button: {
          boxShadow: "none",
          defaultShadow: "none",
        },
        Checkbox: {
          // Theme-level checkbox styling – driven by CSS variables from globals.css
          colorBgContainer: "var(--color-cardBg)",
          colorPrimary: "var(--color-primary)",
          colorPrimaryHover: "var(--color-primary)",
          colorBorder: "var(--color-border-1)",
          borderRadiusSM: 4,
          controlInteractiveSize: 16,
        },
      },
    };
  }, [antdThemeConfig]);

  const darkMode = useMemo(() => themeKey === "dark", [themeKey]);

  return (
    <ThemeContext.Provider
      value={{ themeKey, setThemeKey, options: THEME_OPTIONS, darkMode }}
    >
      <StyleProvider hashPriority="low">
        <ConfigProvider theme={mergedAntdTheme}>{children}</ConfigProvider>
      </StyleProvider>
    </ThemeContext.Provider>
  );
}

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
};

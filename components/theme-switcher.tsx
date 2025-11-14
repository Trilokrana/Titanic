"use client"

import { useTheme } from "@/components/theme-provider"
import { Select } from "antd"

export default function ThemeSwitcher() {
  const { themeKey, setThemeKey, options } = useTheme()

  return (
    <div className="p-2">
      <Select
        value={themeKey}
        style={{ width: 140 }}
        options={options}
        onChange={(v) => setThemeKey(v)}
      />
    </div>
  )
}

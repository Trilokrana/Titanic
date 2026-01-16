import type { Config } from "tailwindcss";

const config = {
  // Enable !important for all utility classes to override Ant Design styles
  // This ensures Tailwind utilities always take precedence over Ant Design's CSS-in-JS styles
  important: true,

  // Content paths for Tailwind to scan for classes
  // Tailwind v4 will automatically scan these paths
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./utils/**/*.{js,ts,jsx,tsx,mdx}",
    "./hooks/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/react-tailwindcss-datepicker/dist/index.esm.js",
  ],
  safelist: [
    "grid",
    "grid-cols-7",
    "flex",
    "flex-col",
    "flex-row",
    "justify-between",
    "items-center",
    "w-full",
    "h-full",
    "min-h-full",
    "gap-y-0.5",
    "space-x-1.5",
    "relative",
    "absolute",
    "z-10",
    "transition-all",
    "duration-300",
    "ease-out",
    "opacity-0",
    "opacity-100",
    "translate-y-4",
    "translate-y-0",
    {
      pattern: /bg-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{1,3}/,
      variants: ["hover", "focus", "active", "disabled", "dark"],
    },
    {
      pattern: /text-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{1,3}/,
      variants: ["hover", "focus", "active", "disabled", "dark"],
    },
    {
      pattern: /border-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{1,3}/,
      variants: ["hover", "focus", "active", "disabled", "dark"],
    },
    {
      pattern: /ring-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{1,3}/,
      variants: ["hover", "focus", "active", "disabled", "dark"],
    },
  ],
};

export default config;

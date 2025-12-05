import type { Config } from "tailwindcss";

const config: Config = {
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
  ],
};

export default config;

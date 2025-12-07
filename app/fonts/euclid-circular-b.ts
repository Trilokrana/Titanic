import localFont from "next/font/local";

// Euclid Circular B font configuration
export const euclidCircular = localFont({
  src: [
    { path: "./EuclidCircularB-Light.woff2", weight: "300", style: "normal" },
    {
      path: "./EuclidCircularB-LightItalic.woff2",
      weight: "300",
      style: "italic",
    },
    { path: "./EuclidCircularB-Regular.woff2", weight: "400", style: "normal" },
    { path: "./EuclidCircularB-Italic.woff2", weight: "400", style: "italic" },
    { path: "./EuclidCircularB-Medium.woff2", weight: "500", style: "normal" },
    {
      path: "./EuclidCircularB-MediumItalic.woff2",
      weight: "500",
      style: "italic",
    },
    {
      path: "./EuclidCircularB-SemiBold.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "./EuclidCircularB-SemiBoldItalic.woff2",
      weight: "600",
      style: "italic",
    },
    { path: "./EuclidCircularB-Bold.woff2", weight: "700", style: "normal" },
    {
      path: "./EuclidCircularB-BoldItalic.woff2",
      weight: "700",
      style: "italic",
    },
  ],
  variable: "--font-euclid-circular",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

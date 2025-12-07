"use client";
import { useTheme } from "@/components/theme-provider";
import dynamic from "next/dynamic";
import animationDataSecondary from "./loader-dara-secondary.json";
import animationDataLight from "./loader-data-lightmode.json";
import animationDataDark from "./loader-data.json";
import Lottie from "lottie-react";

// Import lottie-react dynamically to avoid SSR issues
export default function LottieLoader({ secondary = false, className = "" }) {
  const { darkMode } = useTheme();
  return (
    <Lottie
      animationData={
        secondary
          ? animationDataSecondary
          : darkMode
            ? animationDataDark
            : animationDataLight
      }
      className={
        "flex justify-center items-center max-w-[180px] pr-[10px] " + className
      }
      loop={true}
    />
  );
}

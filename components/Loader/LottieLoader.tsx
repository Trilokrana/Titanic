import { useShared } from "@/context/SharedContext";
import dynamic from "next/dynamic";
import animationDataSecondary from "./loader-dara-secondary.json";
import animationDataLight from "./loader-data-lightmode.json";
import animationDataDark from "./loader-data.json";

// Import lottie-react dynamically to avoid SSR issues
const LottiePlayer = dynamic(() => import("lottie-react"), {
  ssr: false // This will disable server-side rendering for this component
});

export default function LottieLoader({ secondary = false, className = "" }) {
  const { darkMode } = useShared();
  return (
    <LottiePlayer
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

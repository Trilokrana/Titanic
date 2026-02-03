import React, { useEffect, useState } from "react";

interface SemiCircleProgressBarProps {
  progress: number; // Progress in percentage (0 to 100)
  size: number; // Diameter of the SVG container
  strokeWidth: number; // Width of the stroke line
  startColor: string; // Start color of the gradient
  endColor: string; // End color of the gradient
  strokeColor: string; // Stroke color
}

const SemiCircleProgressBar: React.FC<SemiCircleProgressBarProps> = ({
  progress,
  size,
  strokeWidth,
  startColor,
  strokeColor,
  endColor,
}) => {
  const [currentProgress, setCurrentProgress] = useState(0);
  // Generate a unique ID for the gradient to avoid conflicts
  const gradientId = `progressGradient-${Math.random()
    .toString(36)
    .substr(2, 9)}`;

  useEffect(() => {
    // Smooth transition for the progress change
    const interval = setInterval(() => {
      setCurrentProgress((prevProgress) => {
        if (prevProgress < progress) {
          return prevProgress + 1;
        } else if (prevProgress > progress) {
          return prevProgress - 1;
        }
        clearInterval(interval);
        return prevProgress;
      });
    }, 10);

    return () => clearInterval(interval);
  }, [progress]);

  const radius = size / 2 - strokeWidth / 2;
  const viewBox = `0 0 ${size} ${size / 2 + strokeWidth / 2}`;
  const pathD = `M ${strokeWidth / 2}, ${size / 2}
                 A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${
                   size / 2
                 }`;

  const circumference = Math.PI * radius;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference * (1 - currentProgress / 100);

  // Adjusting the gradient to fit the visible stroke length
  const gradientSpread = currentProgress / 100;

  return (
    <svg width={size} height={size / 2 + strokeWidth / 2} viewBox={viewBox}>
      <defs>
        <linearGradient
          id={gradientId}
          x1="0%"
          y1="0%"
          x2={`${gradientSpread * 100}%`}
          y2="0%"
        >
          <stop offset="0%" stopColor={startColor} />
          <stop offset="100%" stopColor={endColor} />
        </linearGradient>
      </defs>
      {/* Background Path */}
      <path
        d={pathD}
        fill="none"
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {/* Progress Path */}
      <path
        d={pathD}
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={strokeDasharray}
        strokeDashoffset={strokeDashoffset}
      />
    </svg>
  );
};

export default SemiCircleProgressBar;

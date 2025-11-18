import { extractDomain } from "@/utils/functions";
import React, { useState } from "react";

interface FaviconProps
  extends React.DetailedHTMLProps<
    React.ImgHTMLAttributes<HTMLImageElement>,
    HTMLImageElement
  > {
  target: string;
}

export default function Favicon({ target, ...props }: FaviconProps) {
  const [loading, setLoading] = useState(true);

  return (
    <>
      <img
        {...props}
        style={{
          display: !loading ? "" : "none",
        }}
        onLoad={() => setLoading(false)}
        src={`https://www.google.com/s2/favicons?domain=${extractDomain(
          target
        )}&sz=128`}
      />
      <div
        {...props}
        style={{
          display: loading ? "flex" : "none",
          justifyContent: "center",
          alignItems: "center",
          fontSize: 18,
          fontWeight: 500,
        }}
      >
        {extractDomain(target).charAt(0).toUpperCase()}
      </div>
    </>
  );
}

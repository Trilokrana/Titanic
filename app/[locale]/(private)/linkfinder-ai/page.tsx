import { Metadata } from "next";
import React from "react";
import LinkfinderAi from "./data";

export const metadata: Metadata = {
  title: "Linkfinder",
  alternates: {
    canonical: "/linkfinder-ai",
  },
};

export default function LinkFinderAIPage() {
  return <LinkfinderAi />;
}

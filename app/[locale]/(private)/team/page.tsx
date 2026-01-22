import { Metadata } from "next";
import React from "react";
import Team from "./data";

export const metadata: Metadata = {
  title: "Team",
  alternates: {
    canonical: "/team",
  },
};

export default function TeamPage() {
  return <Team />;
}

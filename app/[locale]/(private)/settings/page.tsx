import { Metadata } from "next";
import React from "react";
import Settings from "./data";

export const metadata: Metadata = {
  title: "Settings",
  alternates: {
    canonical: "/settings",
  },
};

export default function SettingsPage() {
  return <Settings />;
}

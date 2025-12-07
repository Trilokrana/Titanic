import { Metadata } from "next";
import React from "react";
import Notifications from "./data";

export const metadata: Metadata = {
  title: "Settings",
  alternates: {
    canonical: "/notifications",
  },
};

export default function NotificationsPage() {
  return <Notifications />;
}

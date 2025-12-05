import AdminPageLayout from "@/components/Layout/MainLayouts/AdminPageLayout";
import React from "react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminPageLayout>{children}</AdminPageLayout>;
}

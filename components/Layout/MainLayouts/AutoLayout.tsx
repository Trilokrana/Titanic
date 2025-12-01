"use client"

import { routes } from "@/utils/routes";
import NewPageLayout from "./NewPageLayout";
import { usePathname } from "next/navigation";

export default function AutoLayout({
  children,
}: {
  children: any;
}) {
  const pathname = usePathname();
  // if (routes.dashboard.includes(pathname)) {
    return <NewPageLayout>{children}</NewPageLayout>;
  // } else return children;
}

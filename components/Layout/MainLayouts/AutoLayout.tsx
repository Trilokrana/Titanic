"use client";

import { routes } from "@/utils/routes";
import NewPageLayout from "./NewPageLayout";
import { usePathname } from "@/i18n/routing";

export default function AutoLayout({ children }: { children: any }) {
  const pathname = usePathname();
  if (routes.dashboard.includes(pathname)) {
    return <NewPageLayout>{children}</NewPageLayout>;
  } else {
    return children;
  }
}

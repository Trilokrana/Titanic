"use client";

import { routes } from "@/utils/routes";
import NewPageLayout from "./NewPageLayout";
import { usePathname } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { useMemo } from "react";

export default function AutoLayout({ children }: { children: any }) {
  const pathname = usePathname();
  const lang = useLocale();

  // Normalize pathname by removing locale prefix
  const normalizedPathname = useMemo(() => {
    if (!pathname) return "";
    return pathname.startsWith(`/${lang}`)
      ? pathname.slice(lang.length + 1)
      : pathname;
  }, [pathname, lang]);

  const matchesRoute = useMemo(() => {
    if (routes.dashboard.includes(normalizedPathname)) {
      return true;
    }

    // Then check pattern matching for dynamic routes
    return routes.dashboard.some((route) => {
      // Convert route pattern to regex (e.g., "/orders/[orderId]" -> "/orders/[^/]+")
      const pattern = route.replace(/\[.*?\]/g, "[^/]+");
      const regex = new RegExp(`^${pattern}$`);
      return regex.test(normalizedPathname);
    });
  }, [normalizedPathname]);

  if (matchesRoute) {
    return <NewPageLayout>{children}</NewPageLayout>;
  } else {
    return children;
  }
}

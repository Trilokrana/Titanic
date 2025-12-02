import { redirect } from "@/i18n/routing";
import { getLocale } from "next-intl/server";

export default async function page() {
  const locale = await getLocale();
  return redirect({ href: "/admin/dashboard", locale: locale });
}

import AppWrapper from "@/components/AppWrapper";
import { redirect } from "@/i18n/routing";
import { getLocale } from "next-intl/server";
import { cookies } from "next/headers";

export default async function PrivateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const locale = await getLocale();
  const token = cookieStore.get("access_token")?.value ?? "";
  if (!token) {
    return redirect({ href: "/sign-in", locale: locale });
  }
  return <AppWrapper>{children}</AppWrapper>;
}

import { redirect } from "@/i18n/routing";
import { getLocale } from "next-intl/server";
import { cookies } from "next/headers";

export default async function PrivateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

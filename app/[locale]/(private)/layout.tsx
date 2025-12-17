import { redirect } from "@/i18n/routing";
import supabaseAdmin from "@/utils/supabase-admin";
import { getLocale } from "next-intl/server";

export default async function PrivateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const { data, error } = await supabaseAdmin.auth.getClaims();
  // console.log(data, error);
  if (error) {
    return redirect({ href: "/sign-in", locale: locale });
  }
  return children;
}

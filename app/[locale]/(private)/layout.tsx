import AppWrapper from "@/components/AppWrapper";
import { cookies } from "next/headers";
import { redirect } from "@/i18n/routing";

export default async function PrivateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value ?? "";
  if (!token) {
    return redirect("/sign-in");
  }
  return <AppWrapper>{children}</AppWrapper>;
}

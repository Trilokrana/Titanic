import { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { generateMetadata as genMeta } from "@/utils/metadata";
import AdminCustomersPage from "./data";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("AdminCustomers");
  return genMeta({
    title: t("metaTitle"),
  });
}

export default function Page() {
  return <AdminCustomersPage />;
}

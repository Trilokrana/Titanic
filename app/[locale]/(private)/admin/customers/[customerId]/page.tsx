import { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { generateMetadata as genMeta } from "@/utils/metadata";
import AdminCustomerDetailsPage from "./data";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("AdminCustomerDetails");
  return genMeta({
    title: t("metaTitle"),
  });
}

export default function Page() {
  return <AdminCustomerDetailsPage />;
}

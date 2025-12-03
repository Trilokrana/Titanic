import { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { generateMetadata as genMeta } from "@/utils/metadata";
import AdminProductDetailsPage from "./data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ domain: string; locale: string }>;
}): Promise<Metadata> {
  const t = await getTranslations("AdminProductDetails");
  return genMeta({
    title: t("metaTitle"),
  });
}

export default async function Page({
  params,
}: {
  params: Promise<{ domain: string; locale: string }>;
}) {
  await params; // Ensure params are resolved
  return <AdminProductDetailsPage />;
}

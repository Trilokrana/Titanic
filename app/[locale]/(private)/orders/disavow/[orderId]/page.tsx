import { generateMetadata as genMeta } from "@/utils/metadata";
import { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import OrderDetails from "./data";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Orders");
  return genMeta({
    title: t("Orders"),
  });
}

export default function OrderDetailsPage() {
  return <OrderDetails />;
}

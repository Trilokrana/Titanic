import { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { generateMetadata as genMeta } from "@/utils/metadata";
import OrderDetails from "./data";
import { useTranslations } from "next-intl";

export async function generateMetadata(): Promise<Metadata> {
  const t = useTranslations("Orders");
  return genMeta({
    title: t("Orders"),
  });
}

export default function OrderDetailsPage() {
  return <OrderDetails />;
}

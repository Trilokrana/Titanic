import { Metadata } from "next";
import { generateMetadata as genMeta } from "@/utils/metadata";
import AdminPublisherPackageDetailsPage from "./data";

export async function generateMetadata(): Promise<Metadata> {
  return genMeta({
    title: "Publisher Package",
  });
}

export default function Page() {
  return <AdminPublisherPackageDetailsPage />;
}

import { Metadata } from "next";
import { generateMetadata as genMeta } from "@/utils/metadata";
import AdminDashboardNewsPage from "./data";


export async function generateMetadata(): Promise<Metadata> {
  return genMeta({
    title: 'News',
  });
}
export default function Page() {
  return <AdminDashboardNewsPage />;
}

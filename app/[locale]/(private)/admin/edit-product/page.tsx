import { Metadata } from "next";
import { generateMetadata as genMeta } from "@/utils/metadata";
import AdminPage from "./data";


export async function generateMetadata(): Promise<Metadata> {
  return genMeta({
    title: 'Edit Product',
  });
}
export default function Page() {
  return <AdminPage />;
}

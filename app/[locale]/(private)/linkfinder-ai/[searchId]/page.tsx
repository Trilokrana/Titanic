import { Metadata } from "next";
import SearchId from "./data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ searchId: string }>;
}): Promise<Metadata> {
  const { searchId } = await params;
  return {
    title: "Linkfinder",
    alternates: {
      canonical: `/linkfinder-ai/${searchId}`,
    },
  };
}

export default async function SearchIdPage({
  params,
}: {
  params: Promise<{ searchId: string }>;
}) {
  const { searchId } = await params;
  return <SearchId params={{ searchId }} />;
}

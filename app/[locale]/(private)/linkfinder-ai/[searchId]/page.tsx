import SearchId from "./data";

export default async function SearchIdPage({
  params,
}: {
  params: Promise<{ searchId: string }>;
}) {
  const { searchId } = await params;
  return <SearchId params={{ searchId }} />;
}
"use client";

import AdminPageLayout from "@/components/Layout/MainLayouts/AdminPageLayout";
import AISearchResultAdmin from "@/components/Linkfinder/AISearchResultAdmin";
import LottieLoader from "@/components/Loader/LottieLoader";
import BasicMeta from "@/components/Others/BasicMeta";
import { useShared } from "@/context/SharedContext";
import { ISearchAiResult } from "@/types/search";
import Axios from "@/utils/axios";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function AdminLinkfinderSearchIdPage() {
  const params = useParams<{ searchId: string }>();
  const { cart } = useShared();
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<ISearchAiResult>({} as ISearchAiResult);

  const searchId = params?.searchId;

  const fetchResult = async () => {
    if (!searchId) return;
    await Axios.post("/api/admin/linkfinder/result", {
      searchId,
    }).then((res) => {
      if (res.data?.ID) {
        setResult(res.data);
      }
      setLoading(false);
    });
  };

  useEffect(() => {
    if (loading && searchId?.length) {
      fetchResult();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, searchId]);

  if (loading) {
    return (
      <AdminPageLayout>
        <BasicMeta title="Linkfinder" />
        <div className="w-full h-[90vh] flex flex-col justify-center items-center gap-[24px]">
          <LottieLoader />
          <div className="mt-[18px] animate-pulse text-content text-20 font-semibold">
            Daten werden analysiert...
          </div>
        </div>
      </AdminPageLayout>
    );
  }

  return (
    <AdminPageLayout>
      <BasicMeta title="Linkfinder" />
      <AISearchResultAdmin data={result} />
    </AdminPageLayout>
  );
}


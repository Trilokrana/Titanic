"use client";
import AiSearchResult from "@/components/Linkfinder/AISearchResult";
import StickyCartOverview from "@/components/Linkfinder/StickyCartOverview";
import LottieLoader from "@/components/Loader/LottieLoader";
import BasicMeta from "@/components/Others/BasicMeta";
import Show from "@/components/Others/Show";
import { useShared } from "@/context/SharedContext";
import { useRouter } from "@/i18n/routing";
import { TCompetitor, TKeywordData, TSearchData } from "@/types/search";
import Axios from "@/utils/axios";
import { useTranslations } from "next-intl";

import { useEffect, useState } from "react";

export default function SearchId({ params }: { params: { searchId: string } }) {
  const router = useRouter();
  const t = useTranslations("LinkFinderAI");
  const { darkMode } = useShared();
  const [loading, setLoading] = useState(false);
  const [searchData, setSearchData] = useState<TSearchData | null>(null);
  const [competitors, setCompetitors] = useState<TCompetitor[]>([]);
  const [keywords, setKeywords] = useState<TKeywordData[]>([]);

  const { searchId } = params;

  const fetchResult = async () => {
    try {
      setLoading(true);
      const { data } = await Axios.post("/api/ai/result", {
        searchId,
      });
      if (data?.searchData?.ID) {
        setSearchData(data?.searchData);
        setCompetitors(data?.competitorsData);
        setKeywords(data?.keywordsData);
      }
    } catch (error: any) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!!searchId) {
      fetchResult();
    }
  }, [searchId]);

  if (loading) {
    return (
      <>
        <BasicMeta title="Linkfinder" />

        <div
          className="pt-[65px] min-h-[calc(100vh-165px)] flex flex-col items-center justify-center"
          style={
            darkMode
              ? {
                  backgroundImage: "url('/assets/svg/lines-bg.svg')",
                  backgroundPosition: "center top",
                }
              : {}
          }
        >
          <div className="fade-in w-full pb-[10vh] flex flex-col justify-center items-center gap-[24px]">
            <LottieLoader />
            <div className="mt-[18px] animate-pulse text-content text-20 font-semibold">
              {t("Data is being analyzed")}
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <BasicMeta title="Linkfinder" />
      <Show IF={!!searchData?.ID}>
        <AiSearchResult
          searchData={searchData!}
          competitors={competitors}
          keywords={keywords}
        />
      </Show>
      <StickyCartOverview />
    </>
  );
}

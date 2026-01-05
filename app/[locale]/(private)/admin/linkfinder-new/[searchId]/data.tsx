"use client";

import AiSearchResultAdminNew from "@/components/Linkfinder/AISearchResultAdminNew";
import StickyCartOverview from "@/components/Linkfinder/StickyCartOverview";
import LottieLoader from "@/components/Loader/LottieLoader";
import Show from "@/components/Others/Show";
import { useShared } from "@/context/SharedContext";
import { TCompetitor, TKeywordData, TSearchData } from "@/types/search";
import Axios from "@/utils/axios";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useTheme } from "@/components/theme-provider";

export default function AdminLinkfinderNewResultPage() {
  const t = useTranslations("AdminLinkfinderNew");
  const { themeKey } = useTheme();
  const darkMode = themeKey === "dark";
  const params = useParams<{ searchId: string }>();

  const [loading, setLoading] = useState(false);
  const [searchData, setSearchData] = useState<TSearchData | null>(null);
  const [competitors, setCompetitors] = useState<TCompetitor[]>([]);
  const [keywords, setKeywords] = useState<TKeywordData[]>([]);

  const searchId = decodeURIComponent(params?.searchId ?? "");

  const fetchResult = async () => {
    if (!searchId) return;
    try {
      setLoading(true);
      const { data } = await Axios.post("/api/admin/linkfinder-new/result", {
        searchId,
      });
      if (data?.searchData?.ID) {
        setSearchData(data?.searchData);
        setCompetitors(data?.competitorsData);
        setKeywords(data?.keywordsData);
      }
    } catch (error: any) {
      // eslint-disable-next-line no-console
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResult();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchId]);

  if (loading) {
    return (
      <>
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
              {t("loading")}
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Show IF={!!searchData?.ID}>
        <AiSearchResultAdminNew
          searchData={searchData!}
          competitors={competitors}
          keywords={keywords}
        />
      </Show>
      {/* <StickyCartOverview /> */}
    </>
  );
}

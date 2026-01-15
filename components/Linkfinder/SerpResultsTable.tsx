"use client";
import React, { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import clsx from "clsx";
import styled from "styled-components";
import { Inter } from "next/font/google";

import { useTheme } from "@/components/theme-provider";
import { extractDomain, formatNumber } from "@/utils/functions";
import { TablePopover } from "./AISearchResult";
import { TKeywordData } from "@/types/search";

const inter = Inter({ subsets: ["latin"] });

const SerpTable = styled.table<{ $darkMode: boolean }>`
  th {
    border-top: ${({ $darkMode }) =>
      $darkMode ? "1px solid #FFFFFF1A" : "1px solid #E5E7EB"};
    border-bottom: ${({ $darkMode }) =>
      $darkMode ? "1px solid #FFFFFF1A" : "1px solid #E5E7EB"};
  }
`;

type SerpResultsTableProps = {
  keywords: TKeywordData[];
  activeKeyword: string;
};

const SerpResultsTable = ({
  keywords,
  activeKeyword,
}: SerpResultsTableProps) => {
  const t = useTranslations("global");
  const lang = useLocale();
  const { darkMode } = useTheme();
  const [showNextFive, setShowNextFive] = useState(false);

  const serpResult = useMemo(() => {
    return (
      keywords.find((item) => item.KEYWORD === activeKeyword)?.SERP_RESULT || []
    );
  }, [activeKeyword, keywords]);

  const toggleShowNext = () => {
    setShowNextFive(!showNextFive);
  };

  return (
    <>
      <div className="px-[24px] font-medium text-14 flex items-center text-content mt-4">
        {t("Top 10 Results for")} : {activeKeyword}
      </div>
      {/* SERP Table */}
      <div className="overflow-y-hidden overflow-x-auto -mt-2">
        <SerpTable
          $darkMode={darkMode}
          className="table-auto w-full text-content"
        >
          <colgroup>
            <col className="!w-[70px]" />
            <col className="!w-[350px]" />
            <col className="!w-[80px]" />
            <col className="!w-[90px]" />
            <col className="!w-[120px]" />
          </colgroup>

          <thead>
            <tr className={clsx("text-12 text-[#6B6B6C] whitespace-nowrap")}>
              <th className="text-left py-[12px] px-[24px] font-medium">
                Pos.
              </th>
              <th className="text-left py-[12px] pr-[24px] font-medium">URL</th>
              <th className="text-right py-[12px] px-[24px] font-medium">DR</th>
              <th className="text-right py-[12px] px-[24px] font-medium">RD</th>
              <th className="text-right py-[12px] px-[24px] font-medium">
                {t("Traffic Value")}
              </th>
            </tr>
          </thead>

          <tbody>
            {serpResult
              .slice(!showNextFive ? 0 : 5, !showNextFive ? 5 : 10)
              .map((r, i) => (
                <tr
                  key={i}
                  className={clsx(
                    "text-content whitespace-nowrap",
                    inter.className
                  )}
                >
                  <td className="text-14 text-left py-[16px] px-[24px]">
                    #{serpResult.indexOf(r) + 1}
                  </td>
                  <td className="text-14 py-[16px] pr-[24px]">
                    <Link
                      href={r.URL}
                      target="_blank"
                      className="dark:text-white! text-gray-700! hover:underline!"
                    >
                      {extractDomain(r.URL)}
                    </Link>
                  </td>
                  <td className="text-14 text-right py-[16px] px-[24px]">
                    {formatNumber(r.DR, lang)}
                  </td>

                  <td className="text-14 text-right py-[16px] px-[24px]">
                    {formatNumber(r.RD, lang)}
                  </td>

                  <td className="text-14 text-right py-[16px] px-[24px]">
                    {Math.round(r.TRAFFIC_VALUE) === 0 ? (
                      <TablePopover content="Keine CPC-Daten verfügbar, möglicherweise wegen Inhaltsrichtlinien" />
                    ) : (
                      <>
                        {lang !== "de" && "€ "}
                        {formatNumber(Math.round(r.TRAFFIC_VALUE), lang)}
                        {lang === "de" && " € "} ({t("mo")})
                      </>
                    )}
                  </td>
                </tr>
              ))}
          </tbody>
        </SerpTable>
      </div>

      <div className="pb-[24px]">
        {showNextFive ? (
          <div className="flex items-center justify-center">
            <button
              onClick={toggleShowNext}
              className="text-14 px-2 font-normal text-content cursor-pointer transition-all hover:opacity-50"
            >
              {t("LINKFINDER_SERP_POSITION")} (1-5)
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-center">
            <button
              onClick={toggleShowNext}
              className="text-14 px-2 font-normal text-content cursor-pointer transition-all hover:opacity-50"
            >
              {t("LINKFINDER_SERP_POSITION")} (6-10)
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default SerpResultsTable;

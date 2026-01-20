"use client";
import { useTheme } from "@/components/theme-provider";
import { TCompetitor } from "@/types/search";
import { extractDomain, formatNumber } from "@/utils/functions";
import clsx from "clsx";
import { useLocale, useTranslations } from "next-intl";
import { Inter } from "next/font/google";
import { Link } from "@/i18n/routing";
import React from "react";
import styled from "styled-components";

const inter = Inter({ subsets: ["latin"] });

const StyledTable = styled.table<{ $darkMode: boolean }>`
  th {
    border-top: ${({ $darkMode }) =>
      $darkMode ? "1px solid #FFFFFF1A" : "1px solid #E5E7EB"};
    border-bottom: ${({ $darkMode }) =>
      $darkMode ? "1px solid #FFFFFF1A" : "1px solid #E5E7EB"};
  }
`;

type CompetitorsTableProps = {
  competitors: TCompetitor[];
};

const CompetitorsTable = ({ competitors }: CompetitorsTableProps) => {
  const lang = useLocale();
  const { darkMode } = useTheme();

  return (
    <div className="overflow-y-hidden overflow-x-auto -mt-4">
      <StyledTable
        $darkMode={darkMode}
        className="table-auto w-full text-content"
      >
        <colgroup>
          <col className="!w-[70px]" />
          <col className="!w-[350px]" />
          <col className="!w-[80px]" />
          <col className="!w-[200px]" />
        </colgroup>

        <thead>
          <tr className={clsx("text-12 text-[#6B6B6C] whitespace-nowrap")}>
            <th className="text-left py-[12px] px-[24px] font-medium">#</th>
            <th className="text-left py-[12px] pr-[24px] font-medium">URL</th>
            <th className="text-right py-[12px] px-[24px] font-medium">DR</th>
            <th className="text-right py-[12px] px-[24px] font-medium">
              Traffic (per month)
            </th>
          </tr>
        </thead>

        <tbody>
          {competitors.map((item, i: number) => (
            <tr
              key={i}
              className={clsx(
                "text-content whitespace-nowrap",
                inter.className
              )}
            >
              <td className="text-14 text-left py-[16px] px-[24px]">
                #{i + 1}
              </td>
              <td className="text-14 py-[16px] pr-[24px] ">
                <Link
                  href={item.DOMAIN}
                  target="_blank"
                  className="dark:text-white! text-gray-700! hover:underline!"
                >
                  {extractDomain(item.DOMAIN)}
                </Link>
              </td>
              <td className="text-14 text-right py-[16px] px-[24px]">
                {item.DR ?? "-"}
              </td>

              <td className="text-14 text-right py-[16px] px-[24px]">
                {item.MONTHLY_TRAFFIC
                  ? `${formatNumber(item.MONTHLY_TRAFFIC, lang)} / month`
                  : "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </StyledTable>
    </div>
  );
};

export default CompetitorsTable;

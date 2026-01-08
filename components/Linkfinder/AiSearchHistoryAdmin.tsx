"use client";
import { useShared } from "@/context/SharedContext";
import { useTheme } from "@/components/theme-provider";
import { IDateRange } from "@/types/filter";
import { ISearchAiResult } from "@/types/search";
import Axios from "@/utils/axios";
import { formatNumber } from "@/utils/functions";
import { Input, Select } from "antd";
import clsx from "clsx";
import Spinner from "@/components/Customized/Spinner";
import moment from "moment";
import { useLocale, useTranslations } from "next-intl";
import { Inter } from "next/font/google";
import { useRouter } from "@/i18n/routing";
import { useEffect, useState } from "react";
import styled from "styled-components";
import Pagination from "../Customized/Pagination";

const inter = Inter({ subsets: ["latin"] });

const ProjectSelect = styled(Select)`
  height: 44px;

  & .ant-select-selector {
    background: transparent !important;
  }
`;

const HistoryTable = styled.table`
  th {
    font-weight: 500 !important;
  }

  th {
    border-top: ${({ darkMode }: any) =>
      darkMode ? "1px solid #1d222e" : "1px solid #E5E7EB"};
  }
  td,
  th {
    border-top: ${({ darkMode }: any) =>
      darkMode ? "1px solid #1d222e" : "1px solid #E5E7EB"};
  }
`;

export default function AiSearchHistory({
  dateRange,
}: {
  dateRange: IDateRange;
}) {
  const lang = useLocale();
  const { customer } = useShared();
  const { darkMode } = useTheme();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<ISearchAiResult[]>([]);
  const [projectSearch, setProjectSearch] = useState("");

  // pagination
  const [pageSize] = useState(50);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [count, setCount] = useState(0);

  const fetchHistory = async () => {
    await Axios.post("/api/admin/linkfinder/history", {
      projectSearch,
      pageSize,
      page,
      dateRange,
    }).then((res) => {
      if (res.data?.data !== null) {
        setHistory(res.data.data);
        setCount(res.data?.count);
        setPageCount(Math.ceil(res.data?.count / pageSize));
      }
      setLoading(false);
      setLoading(false);
    });
  };

  useEffect(() => {
    if (loading) {
      fetchHistory();
    }
  }, [loading]);

  useEffect(() => {
    setLoading(true);
  }, [projectSearch, page]);

  return (
    <div className="fade-in mt-[32px] w-full bg-white dark:bg-[#151A2A] rounded-[8px] pt-[32px]">
      <div className="px-[32px] mb-[24px] flex items-center justify-between">
        <div className="text-20 text-content dark:text-[#F5F5F6] font-bold">
          Suchverlauf {count > 0 ? `(${count})` : ""}
        </div>

        <Input
          placeholder="Search by Project"
          value={projectSearch}
          className="text-14 max-w-[250px] border-outline-1 rounded-md"
          onChange={(e) => setProjectSearch(e.target.value)}
        />
      </div>

      <div className="overflow-x-auto">
        <HistoryTable className="table-auto w-full text-content dark:text-[#CECFD2]">
          <colgroup>
            <col className="w-[240px]" />
            <col className="w-[100px]" />
            <col className="w-[90px]" />
            <col className="w-[90px]" />
            <col className="w-[90px]" />
            <col className="w-[90px]" />
            <col className="w-[90px]" />
            <col className="w-[90px]" />
            <col className="w-[90px]" />
            <col className="w-[150px]" />
            <col className="w-[100px]" />
            <col className="w-[100px]" />
            <col className="w-[100px]" />
          </colgroup>
          <thead>
            <tr
              className={clsx(
                "text-12 font-medium text-content whitespace-nowrap dark:text-[#94969C]",
                inter.className
              )}
            >
              <th className="text-left py-[12px] px-[24px] pl-[32px]">
                Keyword/Projekt
              </th>
              <th className="text-left py-[12px] px-[24px] pl-[32px]">
                Customer
              </th>
              <th className="text-left py-[12px] px-[24px] pl-[32px]">
                Date/Time
              </th>
              <th className="text-right py-[12px] px-[24px]">Suchvolumen</th>
              <th className="text-right py-[12px] px-[24px]">⌀ DR</th>
              <th className="text-right py-[12px] px-[24px]">⌀ RD</th>
              <th className="text-right py-[12px] px-[24px]">Rank</th>
              <th className="text-right py-[12px] px-[24px]">Target Rank</th>
              <th className="text-right py-[12px] px-[24px]">Publisher</th>
              <th className="text-right py-[12px] px-[24px]">Categories</th>
              <th className="text-right py-[12px] px-[24px]">Time</th>
              <th className="text-right py-[12px] px-[24px]">Tokens</th>
              <th className="text-right py-[12px] px-[24px]">Cost</th>
            </tr>
          </thead>
          <tbody>
            {!loading ? (
              history?.length ? (
                history.map((h) => (
                  <tr
                    key={h.ID}
                    className="cursor-pointer transition-all hover:bg-[#4754670a]"
                    onClick={() => router.push(`/admin/linkfinder/${h.ID}`)}
                  >
                    <td className="text-14 font-bold py-[16px] px-[24px] pl-[32px]">
                      <div className="text-14 leading-20 font-bold">
                        {h.KEYWORD}
                      </div>
                      <div className="text-14 leading-20 font-normal text-[#61646C]">
                        {h.PROJECT}
                      </div>
                    </td>
                    <td className="whitespace-nowrap text-14 py-[16px] px-[24px] text-[#94969C]">
                      {h.CUSTOMER_EMAIL}
                    </td>
                    <td className="whitespace-nowrap text-14 py-[16px] px-[24px] text-[#94969C]">
                      {moment(h.CREATED_AT).format("DD-MM-YY / hh:mm A")}
                    </td>
                    <td className="text-14 text-right py-[16px] px-[24px] text-[#94969C]">
                      {formatNumber(h.KEYWORD_VOLUME, lang)}
                    </td>
                    <td className="text-14 text-right py-[16px] px-[24px] text-[#94969C]">
                      {formatNumber(h.PROJECT_DR, lang)}
                    </td>
                    <td className="text-14 text-right py-[16px] px-[24px] text-[#94969C]">
                      {formatNumber(h.PROJECT_RD, lang)}
                    </td>
                    <td className="text-14 text-right py-[16px] px-[24px] text-[#94969C]">
                      {formatNumber(h.PROJECT_RANK, lang)}
                    </td>
                    <td className="text-14 text-right py-[16px] px-[24px] text-[#94969C]">
                      {formatNumber(h.TARGET_RANK, lang)}
                    </td>
                    <td className="text-14 text-right py-[16px] px-[24px] text-[#94969C]">
                      {formatNumber(h.PRODUCTS_COUNT, lang)}
                    </td>
                    <td className="text-14 text-right py-[16px] px-[24px] text-[#94969C]">
                      {h.TARGET_CATEGORIES}
                    </td>
                    <td className="text-14 text-right py-[16px] px-[24px] text-[#94969C]">
                      {h.EXECUTION_TIME}
                    </td>
                    <td className="text-14 text-right py-[16px] px-[24px] text-[#94969C]">
                      {h.TOKENS_CONSUMED}
                    </td>
                    <td className="text-14 text-right py-[16px] px-[24px] text-[#94969C]">
                      {`$${(h.TOKENS_CONSUMED * 0.000045).toFixed(4)}`}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9}>
                    <div className="h-[200px] flex items-center justify-center">
                      <div className="max-w-[500px] text-center text-[#94969C] text-14 leading-24">
                        Wir konnten keine passenden Suchanfragen finden.
                      </div>
                    </div>
                  </td>
                </tr>
              )
            ) : (
              <tr>
                <td colSpan={9}>
                  <div className="h-[200px] flex items-center justify-center">
                    <Spinner />
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </HistoryTable>
      </div>
      <div className="text-[#6b7280] font-medium px-7 py-6 flex justify-between items-center">
        <span>
          {count < pageSize ? count : pageSize} of {formatNumber(count, lang)}
        </span>

        <div className="flex justify-end items-center">
          <Pagination
            activePage={page}
            maxPages={pageCount}
            onPageChange={setPage}
          />
        </div>
      </div>
    </div>
  );
}

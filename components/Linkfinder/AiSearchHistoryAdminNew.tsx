"use client";
import { IDateRange } from "@/types/filter";
import { TSearchDataAdmin } from "@/types/search";
import Axios from "@/utils/axios";
import { formatNumber } from "@/utils/functions";
import { Input, message } from "antd";
import clsx from "clsx";
import Spinner from "@/components/Customized/Spinner";
import moment from "moment";
import { useLocale, useTranslations } from "next-intl";
import { Inter } from "next/font/google";
import { useRouter } from "@/i18n/routing";
import { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import Pagination from "../Customized/Pagination";
import Show from "../Others/Show";

const inter = Inter({ subsets: ["latin"] });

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

export default function AiSearchHistoryAdminNew({
  dateRange,
}: {
  dateRange: IDateRange;
}) {
  const lang = useLocale();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<TSearchDataAdmin[]>([]);
  const [projectSearch, setProjectSearch] = useState("");

  // pagination
  const pageSize = 50;
  const page = useRef(1);
  const [pageCount, setPageCount] = useState(0);
  const [count, setCount] = useState(0);

  console.log(dateRange);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const { data } = await Axios.post(
        "/api/admin/linkfinder-new/search-history",
        {
          page: page.current,
          pageSize,
          dateRange,
          projectSearch,
        },
      );
      setHistory(data.history);
      setCount(data.history[0]?.TOTAL_COUNT ?? 0);
      setPageCount(Math.ceil(data.history[0]?.TOTAL_COUNT / pageSize));
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      page.current = 1;
      fetchHistory();
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [projectSearch, dateRange]);

  return (
    <div className="fade-in mt-[32px] w-full bg-white dark:bg-[#151A2A] rounded-[8px] pt-[32px]">
      <div className="px-[32px] mb-[24px] flex items-center justify-between">
        <div className="text-20 text-content dark:text-[#F5F5F6] font-bold">
          Search History {count > 0 ? `(${count})` : ""}
        </div>

        <Input
          allowClear
          placeholder="Search by Project"
          value={projectSearch}
          className="text-14 max-w-[250px] border-outline-1 rounded-md"
          onChange={(e) => setProjectSearch(e.target.value)}
        />
      </div>

      <div className="overflow-x-auto">
        <HistoryTable className="table-auto w-full text-content dark:text-[#CECFD2]">
          <colgroup>
            <col className="w-[90px]" />
            <col className="w-[200px]" />
            <col className="w-[200px]" />
            <col className="w-[100px]" />
            <col className="w-[200px]" />
            <col className="w-[200px]" />
            <col className="w-[90px]" />
            <col className="w-[90px]" />
          </colgroup>
          <thead>
            <tr
              className={clsx(
                "text-12 font-medium text-content whitespace-nowrap dark:text-[#94969C]",
                inter.className,
              )}
            >
              <th className="text-left py-[12px] px-[24px]">#</th>
              <th className="text-left py-[12px] px-[24px]">Project</th>
              <th className="text-left py-[12px] px-[24px]">Customer</th>
              <th className="text-left py-[12px] px-[24px]">Date/Time</th>
              <th className="text-left py-[12px] px-[24px]">Categories</th>
              <th className="text-left py-[12px] px-[24px]">
                Explicit Categories
              </th>
              <th className="text-right py-[12px] px-[24px]">Search Time</th>
              <th className="text-right py-[12px] px-[24px]">Products</th>
              {/* <th className="text-right py-[12px] px-[24px]">Ahrefs Tokens</th>
              <th className="text-right py-[12px] px-[24px]">Estimated Cost</th> */}
            </tr>
          </thead>
          <tbody>
            <Show IF={loading}>
              <tr>
                <td colSpan={9}>
                  <div className="h-[200px] flex items-center justify-center">
                    <Spinner />
                  </div>
                </td>
              </tr>
            </Show>
            <Show IF={!loading}>
              <>
                <Show IF={!history?.length}>
                  <tr>
                    <td colSpan={9}>
                      <div className="h-[200px] flex items-center justify-center">
                        <div className="max-w-[500px] text-center text-[#94969C] text-14 leading-24">
                          Wir konnten keine passenden Suchanfragen finden.
                        </div>
                      </div>
                    </td>
                  </tr>
                </Show>
                <Show IF={!!history.length}>
                  <>
                    {history.map((h, i) => (
                      <tr
                        key={h.ID}
                        className="cursor-pointer transition-all hover:bg-[#4754670a]"
                        onClick={() =>
                          router.push(`/admin/linkfinder-new/${h.ID}`)
                        }
                      >
                        <td className="whitespace-nowrap text-14 py-[16px] px-[24px]">
                          {i + 1}
                        </td>
                        <td className="text-14 font-bold py-[16px] px-[24px] pl-[24px]">
                          {h.PROJECT}
                        </td>
                        <td className="whitespace-nowrap text-14 py-[16px] px-[24px]">
                          {h.CUSTOMER_EMAIL}
                        </td>
                        <td className="whitespace-nowrap text-14 py-[16px] px-[24px]">
                          {moment(h.CREATED_AT).format("DD-MM-YY - hh:mm A")}
                        </td>
                        <td className="text-14 py-[16px] px-[24px] whitespace-nowrap">
                          {h.TARGET_CATEGORIES}
                        </td>
                        <td className="text-14 py-[16px] px-[24px] whitespace-nowrap">
                          {h.EXPLICIT_CATEGORIES ?? "-"}
                        </td>
                        <td className="text-14 text-right py-[16px] px-[24px] whitespace-nowrap">
                          {h.EXECUTION_TIME} seconds
                        </td>
                        <td className="text-14 text-right py-[16px] px-[24px]">
                          {formatNumber(h.RESULTS_COUNT, lang)}
                        </td>
                      </tr>
                    ))}
                  </>
                </Show>
              </>
            </Show>
          </tbody>
        </HistoryTable>
      </div>
      <div className="text-[#6b7280] font-medium px-7 py-6 flex justify-between items-center">
        <span>
          {count < pageSize ? count : pageSize} of {formatNumber(count, lang)}
        </span>

        <div className="flex justify-end items-center">
          <Pagination
            activePage={page.current}
            maxPages={pageCount}
            onPageChange={(pageNo) => {
              page.current = pageNo;
              fetchHistory();
            }}
          />
        </div>
      </div>
    </div>
  );
}

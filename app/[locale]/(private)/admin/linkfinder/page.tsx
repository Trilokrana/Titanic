"use client";

import AdminPageLayout from "@/components/Layout/MainLayouts/AdminPageLayout";
import AiSearchHistory from "@/components/Linkfinder/AiSearchHistoryAdmin";
import BasicMeta from "@/components/Others/BasicMeta";
import { IDateRange } from "@/types/filter";
import Axios from "@/utils/axios";
import { ChevronDownIcon, ChevronUpIcon } from "@heroicons/react/24/outline";
import { DatePicker, Spin, Statistic } from "antd";
import clsx from "clsx";
import dayjs from "dayjs";
import { Inter } from "next/font/google";
import { useEffect, useState } from "react";
import styled from "styled-components";

const inter = Inter({ subsets: ["latin"] });

type LinkFinderStats = {
  total_customer_count: number;
  total_project_count: number;
  average_products_count: number;
  average_execution_time: number;
  average_search_per_customer: number;
  average_tokens_consumed: number;
  total_searches: number;
  total_tokens_consumed: number;
};

const TopCustomersTable = styled.table`
  th {
    border-top: 1px solid rgba(var(--color-border-1));
    border-bottom: 1px solid rgba(var(--color-border-1));
  }
  td {
    border-bottom: 1px solid rgba(var(--color-border-1));
  }
`;

export default function AdminLinkfinderStatsPage() {
  const [stats, setStats] = useState<LinkFinderStats>({} as LinkFinderStats);

  const [dateRange, setDateRange] = useState<IDateRange>({
    start: null,
    end: null,
  } as IDateRange);
  const [topCustomers, setTopCustomrs] = useState<
    Array<{
      CUSTOMER_ID: string;
      EMAIL: string;
      SEARCHES_COUNT: string;
    }>
  >([]);
  const [topProjects, setTopProjects] = useState<
    Array<{
      PROJECT: string;
      SEARCH_COUNT: string;
    }>
  >([]);

  const [expand, setExpand] = useState(false);
  const [loading, setLoading] = useState(true);

  const toggleExpand = () => {
    setExpand(!expand);
  };

  const fetchInitialData = async () => {
    const statsResp = await Axios.post(
      "/api/admin/linkfinder/stats",
      dateRange,
    ).then((res) => res.data);
    if (statsResp.data?.length) {
      setStats(statsResp.data?.[0]);
    }

    const topCustomersResp = await Axios.post(
      "/api/admin/linkfinder/top-customers",
      dateRange,
    ).then((res) => res.data);
    if (topCustomersResp.data?.length) {
      setTopCustomrs(topCustomersResp.data);
    }

    const topProjectsResp = await Axios.post(
      "/api/admin/linkfinder/top-projects",
      dateRange,
    ).then((res) => res.data);
    if (topProjectsResp.data?.length) {
      setTopProjects(topProjectsResp.data);
    }

    setLoading(false);
  };

  useEffect(() => {
    if (loading) {
      fetchInitialData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  useEffect(() => {
    if (dateRange.end?.length || (!dateRange.start && !dateRange.end)) {
      setLoading(true);
    }
  }, [dateRange.start, dateRange.end]);

  return (
    <AdminPageLayout>
      <BasicMeta title="Linkfinder" />
      <div className="w-full flex justify-between items-center">
        <div className="text-content text-22 xl:text-24 font-medium leading-[38px]">
          Linkfinder Stats
        </div>

        {/* @ts-ignore */}
        <DatePicker.RangePicker
          value={[
            // @ts-ignore
            dateRange.start ? dayjs(dateRange.start, "DD-MM-YYYY") : undefined,
            // @ts-ignore
            dateRange.end ? dayjs(dateRange.end, "DD-MM-YYYY") : undefined,
          ]}
          format="DD-MM-YYYY"
          onChange={(_vals, [_start, _end]) => {
            setDateRange({ start: _start, end: _end });
          }}
        />
      </div>

      {!loading ? (
        <>
          <div className="mt-5 grid grid-cols-4 gap-[24px]">
            <div className="px-[32px] py-[24px] bg-white rounded-[8px]">
              <Statistic title="Total Searches" value={stats.total_searches} />
            </div>
            <div className="px-[32px] py-[24px] bg-white rounded-[8px]">
              <Statistic
                title="Customers Count"
                value={stats.total_customer_count}
              />
            </div>
            <div className="px-[32px] py-[24px] bg-white rounded-[8px]">
              <Statistic
                title="Projects Count"
                value={stats.total_project_count}
              />
            </div>
            <div className="px-[32px] py-[24px] bg-white rounded-[8px]">
              <Statistic
                title="Total Cost"
                value={`$${(stats.total_tokens_consumed * 0.000045)?.toFixed(
                  2,
                )}`}
              />
            </div>
            <div className="px-[32px] py-[24px] bg-white rounded-[8px]">
              <Statistic
                className="whitespace-nowrap"
                title="Avg Search / Customer"
                value={Math.round(stats.average_search_per_customer)}
              />
            </div>
            <div className="px-[32px] py-[24px] bg-white rounded-[8px]">
              <Statistic
                title="Avg Recommended Products"
                value={Math.round(stats.average_products_count)}
              />
            </div>

            <div className="px-[32px] py-[24px] bg-white rounded-[8px]">
              <Statistic
                className="whitespace-nowrap"
                title="Avg Time / Search"
                value={`${stats.average_execution_time?.toFixed(1)}s`}
              />
            </div>

            <div className="px-[32px] py-[24px] bg-white rounded-[8px]">
              <Statistic
                title="Avg Tokens / Search"
                value={Math.round(stats.average_tokens_consumed)}
              />
            </div>
            <div className="px-[32px] py-[24px] bg-white rounded-[8px]">
              <Statistic
                className="whitespace-nowrap"
                title="Avg Cost / Search"
                value={`$${(stats.average_tokens_consumed * 0.000045)?.toFixed(
                  4,
                )}`}
              />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-4 gap-[24px]">
            <div className="col-span-2 h-full bg-cardBg rounded-[12px]">
              <div className="h-[60px] px-[24px] text-16 font-bold flex items-center text-content">
                Top Customers
              </div>

              <div className="overflow-y-hidden overflow-x-auto">
                <TopCustomersTable className="table-auto w-full text-content">
                  <colgroup>
                    <col className="!w-[50px]" />
                    <col className="!w-[150px]" />
                    <col className="!w-[50px]" />
                  </colgroup>
                  <thead>
                    <tr
                      className={clsx(
                        "text-12 font-medium text-content whitespace-nowrap dark:text-[#94969C]",
                        inter.className,
                      )}
                    >
                      <th className="text-left py-[12px] px-[24px]">#</th>
                      <th className="text-left py-[12px] px-[24px]">
                        Customer
                      </th>
                      <th className="text-right py-[12px] px-[24px]">
                        Search Count
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {topCustomers.slice(0, expand ? 50 : 5).map((r, i) => (
                      <tr
                        key={r.CUSTOMER_ID}
                        className={
                          "text-content whitespace-nowrap " + inter.className
                        }
                      >
                        <td className="text-14 text-left py-[16px] px-[24px]">
                          #{i + 1}
                        </td>
                        <td className="text-14 py-[16px] px-[24px]">
                          {r.EMAIL}
                        </td>
                        <td className="text-14 text-right py-[16px] px-[24px]">
                          {r.SEARCHES_COUNT}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </TopCustomersTable>
                <div
                  className="w-full cursor-pointer transition-all hover:opacity-50 py-[16px] flex items-center justify-center gap-[6px] text-content"
                  onClick={toggleExpand}
                >
                  {expand ? (
                    <>
                      <div className="text-14 font-normal text-content">
                        Show less
                      </div>
                      <ChevronUpIcon className="h-[12px] w-[12px] stroke-content fill-content" />
                    </>
                  ) : (
                    <>
                      <div className="text-14 font-normal text-content">
                        Show all
                      </div>
                      <ChevronDownIcon className="h-[12px] w-[12px] stroke-content fill-content" />
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="col-span-2 h-full bg-cardBg rounded-[12px]">
              <div className="h-[60px] px-[24px] text-16 font-bold flex items-center text-content">
                Top Projects
              </div>

              <div className="overflow-y-hidden overflow-x-auto">
                <TopCustomersTable className="table-auto w-full text-content">
                  <colgroup>
                    <col className="!w-[50px]" />
                    <col className="!w-[150px]" />
                    <col className="!w-[50px]" />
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
                      <th className="text-right py-[12px] px-[24px]">
                        Search Count
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {topProjects.slice(0, expand ? 50 : 5).map((r, i) => (
                      <tr
                        key={r.PROJECT}
                        className={
                          "text-content whitespace-nowrap " + inter.className
                        }
                      >
                        <td className="text-14 text-left py-[16px] px-[24px]">
                          #{i + 1}
                        </td>
                        <td className="text-14 py-[16px] px-[24px]">
                          {r.PROJECT}
                        </td>
                        <td className="text-14 text-right py-[16px] px-[24px]">
                          {r.SEARCH_COUNT}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </TopCustomersTable>
                <div
                  className="w-full cursor-pointer transition-all hover:opacity-50 py-[16px] flex items-center justify-center gap-[6px] text-content"
                  onClick={toggleExpand}
                >
                  {expand ? (
                    <>
                      <div className="text-14 font-normal text-content">
                        Show less
                      </div>
                      <ChevronUpIcon className="h-[12px] w-[12px] stroke-content fill-content" />
                    </>
                  ) : (
                    <>
                      <div className="text-14 font-normal text-content">
                        Show all
                      </div>
                      <ChevronDownIcon className="h-[12px] w-[12px] stroke-content fill-content" />
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="pb-[100px] w-full">
            <AiSearchHistory dateRange={dateRange} />
          </div>
        </>
      ) : (
        <div className="w-full h-[85vh] flex items-center justify-center">
          <Spin size="large" />
        </div>
      )}
    </AdminPageLayout>
  );
}



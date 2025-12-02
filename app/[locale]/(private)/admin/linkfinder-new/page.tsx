"use client";

import BasicMeta from "@/components/Others/BasicMeta";
import Show from "@/components/Others/Show";
import AiSearchHistoryAdminNew from "@/components/Linkfinder/AiSearchHistoryAdminNew";
import { IDateRange } from "@/types/filter";
import Axios from "@/utils/axios";
import { ChevronDownIcon, ChevronUpIcon } from "@heroicons/react/24/outline";
import { DatePicker, message, Spin, Statistic, Tag } from "antd";
import clsx from "clsx";
import dayjs from "dayjs";
import { Inter } from "next/font/google";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import styled from "styled-components";

type TStats = {
  total_customer_count: number;
  total_project_count: number;
  average_products_count: number;
  average_execution_time: number;
  average_search_per_customer: number;
  average_tokens_per_search: number;
  average_tokens_consumed: number;
  total_searches: number;
  total_tokens_consumed: number;
  orders_count: number;
  searches_with_null_tokens: number;
};

type TTopCustomer = {
  CUSTOMER_ID: string;
  EMAIL: string;
  SEARCHES_COUNT: string;
};

type TTopProject = {
  PROJECT: string;
  SEARCH_COUNT: string;
};

const inter = Inter({ subsets: ["latin"] });

const StyledTable = styled.table`
  th {
    border-top: 1px solid rgba(var(--color-border-1));
    border-bottom: 1px solid rgba(var(--color-border-1));
  }
  td {
    border-bottom: 1px solid rgba(var(--color-border-1));
  }
`;

export default function AdminLinkfinderNewPage() {
  const t = useTranslations("AdminLinkfinderNew");

  const [loading, setLoading] = useState(true);
  const [expand, setExpand] = useState(false);
  const [stats, setStats] = useState<TStats>({} as TStats);
  const [topCustomers, setTopCustomers] = useState<TTopCustomer[]>([]);
  const [topProjects, setTopProjects] = useState<TTopProject[]>([]);
  const [dateRange, setDateRange] = useState<IDateRange>({
    start: null,
    end: null,
  } as IDateRange);

  const toggleExpand = () => {
    setExpand((prev) => !prev);
  };

  const getAvgCosts = (avgAhrefsTokens: number) => {
    // Keywords fetching per API Ahrefs Tokens = 150
    // Ahrefs costs per token = $0.000045
    // Webpilot per api = $0.1
    // Serper per api = $0.0001 * 2
    // Open AI = $0.001 * 2
    return (avgAhrefsTokens + 150) * 0.000045 + 0.1 + 0.0002 + 0.002;
  };

  const getTotalCosts = (
    totalAhrefsTokens: number,
    totalSearches: number,
    searchesWithNullTokens: number,
    avgAhrefsTokens: number,
  ) => {
    const totalTokens =
      totalAhrefsTokens + searchesWithNullTokens * avgAhrefsTokens;
    return (
      (totalTokens + 150 * totalSearches) * 0.000045 +
      (0.1 + 0.0002 + 0.002) * totalSearches
    );
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const { data: statsData } = await Axios.post(
        `/api/admin/linkfinder-new/stats`,
        {
          dateRange,
        },
      );
      const { data: customersData } = await Axios.post(
        `/api/admin/linkfinder-new/top-customers`,
        {
          dateRange,
        },
      );
      const { data: projectsData } = await Axios.post(
        `/api/admin/linkfinder-new/top-projects`,
        {
          dateRange,
        },
      );
      setStats(statsData.stats);
      setTopCustomers(customersData.customers);
      setTopProjects(projectsData.projects);
    } catch (error: any) {
      // eslint-disable-next-line no-console
      console.error(error);
      message.error(t("errors.loadFailed"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange]);

  return (
    <>
      <BasicMeta title={t("metaTitle")} />

      <div className="max-w-[1600px] mx-auto">
        <div className="w-full flex justify-between items-center">
          <div className="text-content text-22 xl:text-24 font-medium leading-[38px] flex items-center gap-2">
            {t("title")} <Tag color="red">New</Tag>
          </div>

          <DatePicker.RangePicker
            value={[
              dateRange.start ? dayjs(dateRange.start, "DD-MM-YYYY") : null,
              dateRange.end ? dayjs(dateRange.end, "DD-MM-YYYY") : null,
            ]}
            format="DD-MM-YYYY"
            onChange={(_, [start, end]) => {
              setDateRange({ start, end } as IDateRange);
            }}
          />
        </div>

        <Show IF={loading}>
          <div className="w-full h-[85vh] flex items-center justify-center">
            <Spin size="large" />
          </div>
        </Show>

        <Show IF={!loading}>
          <>
            <div className="mt-5 grid grid-cols-4 2xl:grid-cols-6 gap-[24px]">
              <div className="px-[24px] py-[24px] bg-white rounded-[8px]">
                <Statistic
                  title={t("cards.totalSearches")}
                  value={stats.total_searches}
                />
              </div>
              <div className="px-[24px] py-[24px] bg-white rounded-[8px]">
                <Statistic
                  title={t("cards.customersCount")}
                  value={stats.total_customer_count}
                />
              </div>
              <div className="px-[24px] py-[24px] bg-white rounded-[8px]">
                <Statistic
                  title={t("cards.projectsCount")}
                  value={stats.total_project_count}
                />
              </div>
              <div className="px-[24px] py-[24px] bg-white rounded-[8px]">
                <Statistic
                  title={t("cards.totalCost")}
                  value={`$${getTotalCosts(
                    stats.total_tokens_consumed,
                    stats.total_searches,
                    stats.searches_with_null_tokens,
                    stats.average_tokens_per_search,
                  )?.toFixed(2)}`}
                />
              </div>
              <div className="px-[24px] py-[24px] bg-white rounded-[8px]">
                <Statistic
                  className="whitespace-nowrap"
                  title={t("cards.avgSearchPerCustomer")}
                  value={Math.round(stats.average_search_per_customer)}
                />
              </div>
              <div className="px-[24px] py-[24px] bg-white rounded-[8px]">
                <Statistic
                  title={t("cards.avgRecommendedProducts")}
                  value={Math.round(stats.average_products_count)}
                />
              </div>

              <div className="px-[24px] py-[24px] bg-white rounded-[8px]">
                <Statistic
                  className="whitespace-nowrap"
                  title={t("cards.avgTimePerSearch")}
                  value={`${stats.average_execution_time}s`}
                />
              </div>

              <div className="px-[24px] py-[24px] bg-white rounded-[8px]">
                <Statistic
                  title={t("cards.avgTokensPerSearch")}
                  value={Math.round(stats.average_tokens_per_search)}
                />
              </div>
              <div className="px-[24px] py-[24px] bg-white rounded-[8px]">
                <Statistic
                  className="whitespace-nowrap"
                  title={t("cards.avgCostPerSearch")}
                  value={`$${getAvgCosts(
                    stats.average_tokens_per_search,
                  )?.toFixed(2)}`}
                />
              </div>
              <div className="px-[24px] py-[24px] bg-white rounded-[8px]">
                <Statistic
                  title={t("cards.ordersCount")}
                  value={stats.orders_count}
                />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-4 gap-[24px]">
              <div className="col-span-2 h-full bg-cardBg rounded-[12px]">
                <div className="h-[60px] px-[24px] text-16 font-bold flex items-center text-content">
                  {t("topCustomers.title")}
                </div>

                <div className="overflow-y-hidden overflow-x-auto">
                  <StyledTable className="table-auto w-full text-content">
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
                          {t("topCustomers.customer")}
                        </th>
                        <th className="text-right py-[12px] px-[24px]">
                          {t("topCustomers.searchCount")}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {topCustomers
                        .slice(0, expand ? 50 : 5)
                        .map((customer, index) => (
                          <tr
                            key={customer.CUSTOMER_ID}
                            className={
                              "text-content whitespace-nowrap " +
                              inter.className
                            }
                          >
                            <td className="text-14 text-left py-[16px] px-[24px]">
                              #{index + 1}
                            </td>
                            <td className="text-14 py-[16px] px-[24px]">
                              {customer.EMAIL}
                            </td>
                            <td className="text-14 text-right py-[16px] px-[24px]">
                              {customer.SEARCHES_COUNT}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </StyledTable>
                  <button
                    type="button"
                    className="w-full cursor-pointer transition-all hover:opacity-50 py-[16px] flex items-center justify-center gap-[6px] text-content"
                    onClick={toggleExpand}
                  >
                    {expand ? (
                      <>
                        <div className="text-14 font-normal text-content">
                          {t("topCustomers.showLess")}
                        </div>
                        <ChevronUpIcon className="h-[12px] w-[12px] stroke-content fill-content" />
                      </>
                    ) : (
                      <>
                        <div className="text-14 font-normal text-content">
                          {t("topCustomers.showAll")}
                        </div>
                        <ChevronDownIcon className="h-[12px] w-[12px] stroke-content fill-content" />
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="col-span-2 h-full bg-cardBg rounded-[12px]">
                <div className="h-[60px] px-[24px] text-16 font-bold flex items-center text-content">
                  {t("topProjects.title")}
                </div>

                <div className="overflow-y-hidden overflow-x-auto">
                  <StyledTable className="table-auto w-full text-content">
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
                          {t("topProjects.project")}
                        </th>
                        <th className="text-right py-[12px] px-[24px]">
                          {t("topProjects.searchCount")}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {topProjects
                        .slice(0, expand ? 50 : 5)
                        .map((project, index) => (
                          <tr
                            key={project.PROJECT}
                            className={
                              "text-content whitespace-nowrap " +
                              inter.className
                            }
                          >
                            <td className="text-14 text-left py-[16px] px-[24px]">
                              #{index + 1}
                            </td>
                            <td className="text-14 py-[16px] px-[24px]">
                              {project.PROJECT}
                            </td>
                            <td className="text-14 text-right py-[16px] px-[24px]">
                              {project.SEARCH_COUNT}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </StyledTable>
                  <button
                    type="button"
                    className="w-full cursor-pointer transition-all hover:opacity-50 py-[16px] flex items-center justify-center gap-[6px] text-content"
                    onClick={toggleExpand}
                  >
                    {expand ? (
                      <>
                        <div className="text-14 font-normal text-content">
                          {t("topProjects.showLess")}
                        </div>
                        <ChevronUpIcon className="h-[12px] w-[12px] stroke-content fill-content" />
                      </>
                    ) : (
                      <>
                        <div className="text-14 font-normal text-content">
                          {t("topProjects.showAll")}
                        </div>
                        <ChevronDownIcon className="h-[12px] w-[12px] stroke-content fill-content" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-5 pb-10 w-full">
              <AiSearchHistoryAdminNew dateRange={dateRange} />
            </div>
          </>
        </Show>
      </div>
    </>
  );
}

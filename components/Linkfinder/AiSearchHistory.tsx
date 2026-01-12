"use client";
import {
  QuestionMarkCircleIcon,
  SearchIcon,
  XCircledIcon,
} from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import { useTheme } from "@/components/theme-provider";
import { TaiSearchHistory } from "@/types/search";
import Axios from "@/utils/axios";
import { formatNumber } from "@/utils/functions";
import { Empty, Input, Popover, Select, message } from "antd";
import clsx from "clsx";
import Spinner from "@/components/Customized/Spinner";
import { useLocale, useTranslations } from "next-intl";
import { Inter } from "next/font/google";
import { useRouter } from "@/i18n/routing";
import React, { useCallback, useEffect, useState } from "react";
import styled from "styled-components";
import Button from "../Customized/Button";
import LinkfinderGuide from "./LinkfinderGuide";

const inter = Inter({ subsets: ["latin"] });

const ProjectSelect = styled(Select) <{ $darkMode: boolean; $focused: boolean }>`
  input {
    box-shadow: unset !important;
  }

  & .ant-select-selector {
    height: 44px !important;
    min-height: 44px !important;
    display: flex !important;
    align-items: center !important;
    padding: 0 12px !important;
    background: transparent !important;

    border: ${({ $focused, $darkMode }: any) =>
    $focused
      ? $darkMode
        ? "1.5px solid #e1ff00 !important"
        : "1.5px solid #3D50EA !important"
      : $darkMode
        ? "1.5px solid #FFFFFF1A !important"
        : "1.5px solid #E5E7EB !important"};
  }

  .ant-select-selection-overflow {
    display: flex !important;
    align-items: center !important;
    height: 44px !important;
  }

  .ant-select-selection-placeholder {
    position: absolute !important;
    top: 50% !important;
    transform: translateY(-50%) !important;
    display: flex !important;
    align-items: center !important;
    height: auto !important;
    line-height: normal !important;
    margin: 0 !important;
    pointer-events: none;
  }

  /* search input */
  .ant-select-selection-search {
    display: flex !important;
    align-items: center !important;
    height: 44px !important;
  }

  .ant-select-selection-search input {
    height: 44px !important;
  }
`;

const SearchInput = styled(Input)<{ $darkMode: boolean }>`
  .ant-input-prefix {
    margin-right: 8px;
  }
`;

const HistoryTable = styled.table<{ $darkMode: boolean }>`
  th {
    font-weight: 500 !important;
  }

  th {
    border-top: ${({ $darkMode }: any) =>
    $darkMode ? "1px solid #FFFFFF1A" : "1px solid #E5E7EB"};
    border-bottom: ${({ $darkMode }: any) =>
    $darkMode ? "1px solid #FFFFFF1A" : "1px solid #E5E7EB"};
  }
`;

interface TablePopoverProps {
  title: string;
  content: string;
}

export const TablePopover: React.FC<TablePopoverProps> = ({
  title,
  content,
}) => {
  const t = useTranslations("LinkfinderAiHistory");
  return (
    <Popover
      placement="bottom"
      arrow
      content={
        <div className="w-[300px] text-12 leading-18 normal-case">
          <div className="font-normal mt-0.5">{t(content)}</div>
        </div>
      }
    >
      <div className="py-[12px] px-[24px] dark:text-[#6B6B6C]">
        <div className="relative">
          {t(title)}
          <QuestionMarkCircleIcon
            className="w-[12px] h-[12px] absolute -right-[14px] top-[2.5px]"
            strokeWidth={2.5}
          />
        </div>
      </div>
    </Popover>
  );
};

export default function AiSearchHistory() {
  const t = useTranslations("LinkfinderAiHistory");
  const lang = useLocale();
  const { customer } = useShared();
  const { darkMode } = useTheme();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<TaiSearchHistory[]>([]);
  const [projectFilters, setProjectFilters] = useState([] as string[]);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [projectFilterFocused, setProjectFilterFocused] = useState(false);
  const [hasHistory, setHasHistory] = useState(false);

  const fetchHistory = async () => {
    setLoading(true);
    await Axios.post("/api/ai/history", {
      searchKeyword,
      projectFilters,
    })
      .then((res) => {
        if (res.data !== null) {
          setHistory(res.data);
          res.data.length && setHasHistory(true);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const deleteHistory = async (historyID: string) => {
    message.open({
      key: "history-delete-loading",
      type: "loading",
      content: "Deleting history...",
      duration: 0,
    });
    try {
      await Axios.delete(`/api/ai/deleteHistory?id=${historyID}`);
      setHistory((prev) => prev.filter((h) => h.ID !== historyID));
      message.open({
        key: "history-delete-loading",
        type: "success",
        content: "History deleted!",
      });
    } catch (error) {
      message.open({
        key: "history-delete-loading",
        type: "error",
        content: "Failed!",
      });
    }
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      fetchHistory();
    }, 500); // 500ms debounce time

    return () => {
      clearTimeout(handler);
    };
  }, [projectFilters, searchKeyword]);

  if (
    !hasHistory &&
    !loading &&
    !history?.length &&
    !!!projectFilters.length &&
    !!!searchKeyword.length &&
    customer.MONTHLY_AI_CREDITS_USED === 0
  ) {
    return (
      <div className="fade-in my-[32px] w-full">
        <LinkfinderGuide />
      </div>
    );
  }

  return (
    <div className="fade-in mb-[32px] mt-[32px] w-full bg-white dark:bg-[#FFFFFF0D] rounded-[8px] py-[32px] border border-[#E5E7EB] dark:border-[#FFFFFF1A]">
      <div className="px-[32px] mb-[24px] flex items-center justify-between">
        <div className="text-20 text-content dark:text-[#F5F5F6] font-bold">
          {t("SEARCH_HISTORY_TITLE")}
        </div>

        <div className="flex gap-4 items-center">
          <SearchInput
            $darkMode={darkMode}
            variant="filled"
            prefix={<SearchIcon />}
            placeholder={t("SEARCH_BY_KEYWORD_PLACEHOLDER")}
            className={clsx("h-[44px] !bg-transparent border-[1.5px]", {
              "!border-[#E5E7EB]": !darkMode,
              "border-[#FFFFFF1A]": darkMode,
              "!border-[#e1ff00]": searchFocused && darkMode,
              "!border-[#3D50EA]": searchFocused && !darkMode,
            })}
            value={searchKeyword}
            style={{ width: 250 }}
            onChange={(e: any) => setSearchKeyword(e.target.value)}
            allowClear={true}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
          />

          <ProjectSelect
            $darkMode={darkMode}
            $focused={projectFilterFocused}
            allowClear
            mode="multiple"
            className="w-[250px] h-[44px] !bg-transparent"
            classNames={{
              popup: {
                root: "linkfinder-dropdown",
              },
            }}
            placeholder={
              <div className="flex gap-2 items-center!">
                <SearchIcon className="w-3.5 stroke-current stroke-2" />
                <span>{t("FILTER_BY_PROJECT_PLACEHOLDER")}</span>
              </div>
            }
            value={projectFilters}
            onChange={(val: any) => {
              setProjectFilters(val as string[]);
            }}
            options={customer.PROJECTS?.map((proj) => ({
              value: proj,
              label: proj,
            }))}
            notFoundContent={
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                imageStyle={{
                  height: 30,
                }}
                description={<span>{t("NO_RESULTS")}</span>}
              ></Empty>
            }
            onFocus={() => setProjectFilterFocused(true)}
            onBlur={() => setProjectFilterFocused(false)}
          />
        </div>
      </div>

      <HistoryTable
        $darkMode={darkMode}
        className="table-auto w-full text-content dark:text-[#CECFD2]"
      >
        <colgroup>
          <col className="w-[450px]" />
          <col className="w-[90px]" />
          <col className="w-[90px]" />
          <col className="w-[90px]" />
          <col className="w-[60px]" />
        </colgroup>
        <thead>
          <tr
            className={clsx(
              "text-12 font-medium text-content dark:text-[#94969C]",
              inter.className
            )}
          >
            <th className="text-left py-[12px] px-[24px] pl-[32px]">
              {t("KEYWORD_PROJECT_COLUMN")}
            </th>

            <th className="text-right cursor-pointer">
              <TablePopover
                title="AVERAGE_DR_TITLE"
                content="AVERAGE_DR_INFO"
              />
            </th>
            <th className="text-right cursor-pointer">
              <TablePopover
                title="AVERAGE_RD_TITLE"
                content="REFERRING_DOMAINS_INFO"
              />
            </th>
            <th className="text-right cursor-pointer">
              <TablePopover title="PUBLISHER_TITLE" content="PUBLISHERS_INFO" />
            </th>
            <th className="text-right pr-[32px]"> </th>
          </tr>
        </thead>
        <tbody>
          {!loading ? (
            history?.length ? (
              history.map((h) => (
                <tr
                  key={h.ID}
                  className="cursor-pointer transition-all hover:bg-gray-50 dark:hover:bg-[#232b3a]"
                  onClick={() =>
                    router.push(
                      `/linkfinder-ai/${h.ID}?backUrl=${encodeURIComponent(
                        "/linkfinder-ai"
                      )}`
                    )
                  }
                >
                  <td className="text-14 font-bold py-[16px] px-[24px] pl-[32px]">
                    <div className="max-w-[450px] overflow-hidden whitespace-nowrap text-ellipsis">
                      <span className="text-14 leading-20 font-bold truncate">
                        {h.KEYWORDS}
                      </span>
                    </div>
                    <div className="max-w-[450px] overflow-hidden whitespace-nowrap text-ellipsis">
                      <span className="text-14 leading-20 font-normal text-[#61646C] truncate">
                        {h.PROJECT}
                      </span>
                    </div>
                  </td>
                  <td className="text-14 font-semibold text-right py-[16px] px-[24px] text-content">
                    {formatNumber(h.PROJECT_DR, lang)}
                  </td>
                  <td className="text-14 font-semibold text-right py-[16px] px-[24px] text-content">
                    {formatNumber(h.PROJECT_RD, lang)}
                  </td>
                  <td className="text-14 font-semibold text-right py-[16px] px-[24px] text-content">
                    {formatNumber(h.PRODUCTS_COUNT, lang)}
                  </td>
                  <td className="text-14 !text-right py-[16px] px-[24px] text-content flex justify-end items-center">
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteHistory(h.ID);
                      }}
                      shape="circle"
                      className="border-0 group mt-1"
                      icon={
                        <XCircledIcon className="h-[20px] w-[20px] stroke-[#94969C]  group-hover:stroke-red-500" />
                      }
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6}>
                  <div className="h-[200px] flex items-center justify-center">
                    <div className="max-w-[500px] text-center text-[#94969C] text-14 leading-24">
                      {t("NO_MATCHING_QUERIES")}
                    </div>
                  </div>
                </td>
              </tr>
            )
          ) : (
            <tr>
              <td colSpan={6}>
                <div className="h-[200px] flex items-center justify-center">
                  <Spinner />
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </HistoryTable>
    </div>
  );
}

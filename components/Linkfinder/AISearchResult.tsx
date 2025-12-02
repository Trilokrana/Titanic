"use client";
import Button from "@/components/Customized/Button";
import {
  AlertTriangleIcon,
  CopyIcon,
  ExportIcon2,
  QuestionMarkCircleIcon,
} from "@/components/Icons";
import { Countries } from "@/data/countries";
import {
  capitalizeFirstLetter,
  formatNumber,
  generateBreadcrumbs,
} from "@/utils/functions";
import { Breadcrumb, Popover, message } from "antd";
import clsx from "clsx";
import copy from "copy-to-clipboard";
import { useLocale, useTranslations } from "next-intl";
import { Inter } from "next/font/google";
import { Link } from "@/i18n/routing";
import React, { useState } from "react";
import styled from "styled-components";
import Favicon from "../Customized/Favicon";
import AiResultTableView from "./AiResultTableView";
import SerpResultsTable from "./SerpResultsTable";
import SemiCircleProgressBar from "../Customized/SemiCircleProgressBar";
import { useShared } from "@/context/SharedContext";
import CompetitorsTable from "./CompetitorsTable";
import { TCompetitor, TKeywordData, TSearchData } from "@/types/search";

const inter = Inter({ subsets: ["latin"] });

const BreadcrumbWrapper = styled.div`
  & .action-btns {
    opacity: 0;
    transition: all 0.2s ease-in-out;
  }
  &:hover {
    & .action-btns {
      opacity: 1;
    }
  }
`;

interface TablePopoverProps {
  content: string;
}

type AiSearchResultProps = {
  searchData: TSearchData;
  competitors: TCompetitor[];
  keywords: TKeywordData[];
};

export const TablePopover: React.FC<TablePopoverProps> = ({ content }) => {
  const t = useTranslations("global");
  return (
    <Popover
      placement="bottomLeft"
      content={
        <div className="w-[300px] text-12 leading-18 normal-case">
          <div className="font-normal mt-0.5">{t(content)}</div>
        </div>
      }
    >
      <div className="dark:text-[#6B6B6C] flex items-center justify-center">
        <AlertTriangleIcon className="cursor-pointer" />
      </div>
    </Popover>
  );
};

export default function AiSearchResult({
  searchData,
  competitors,
  keywords,
}: AiSearchResultProps) {
  const t = useTranslations("global");
  const lang = useLocale();
  const { darkMode } = useShared();

  const [activeKeywordData, setActiveKeywordData] = useState(
    keywords[0] || null,
  );

  return (
    <>
      <div className="pb-[120px]">
        <div className="px-[32px] pt-[18px] w-full flex justify-between items-end">
          <div>
            <div className="mb-[10px] flex items-center gap-[8px]">
              <Favicon
                target={searchData.PROJECT}
                className="bg-white bg-opacity-90 h-[28px] w-[28px] p-[5px] rounded-full"
              />
              <div
                className={clsx(
                  "text-20 font-semibold text-content",
                  inter.className,
                )}
              >
                {capitalizeFirstLetter(searchData.PROJECT?.split(".")?.[0])}
              </div>
            </div>

            {searchData.TARGET?.length && (
              <BreadcrumbWrapper className="flex gap-[8px] items-center cursor-pointer">
                <Breadcrumb
                  rootClassName="text-[#156EF6] cursor-pointer"
                  items={generateBreadcrumbs(searchData.TARGET)}
                  itemRender={(item) => (
                    <div className="text-14 text-[#156EF6]">{item.title}</div>
                  )}
                />
                <div className="action-btns flex items-center gap-[8px]">
                  <Button
                    onClick={() => {
                      let a = document.createElement("a");
                      a.setAttribute("href", `https://${searchData.TARGET}`);
                      a.setAttribute("target", "_blank");
                      a.click();
                    }}
                    type="link"
                    className="h-[10px] !w-[10px] !p-0"
                    icon={
                      <ExportIcon2 className="stroke-[2px] h-[10px] w-[10px] stroke-[#156EF6]" />
                    }
                  />
                  <Button
                    onClick={() => {
                      copy(searchData.TARGET);
                      message.success("URL copied to clipboard!");
                    }}
                    type="link"
                    className="h-[10px] !w-[10px] !p-0"
                    icon={
                      <CopyIcon className="stroke-[1px] h-[12px] w-[12px] stroke-[#156EF6]" />
                    }
                  />
                </div>
              </BreadcrumbWrapper>
            )}
          </div>
        </div>
        <div className="mt-[32px] grid grid-cols-2 gap-x-[30px] gap-y-[32px]">
          <div className="flex flex-col gap-x-[30px] gap-y-[32px]">
            <div className="space-y-8">
              <div className="transition-common h-full bg-white dark:bg-[#FFFFFF0D] border border-[#E5E7EB] dark:border-[#FFFFFF1A] rounded-[12px]">
                <div className="py-[24px] px-[24px] text-14 font-bold flex items-center text-content">
                  {t("Overview")}
                </div>

                <div className="grid grid-cols-2 gap-[24px] pb-[24px] px-[24px]">
                  {/* Metrics */}
                  <div className="grid grid-cols-2 gap-[24px]">
                    <div className="space-y-[2px]">
                      <div className="flex items-center gap-[8px]">
                        <img
                          className="h-[16px] min-w-[16px] w-[16px] rounded-full object-cover border-[1.5px] border-white"
                          src={`/assets/svg/flags-icons/${searchData.REGION.toLowerCase()}.svg`}
                        />
                        <div className="text-14 leading-24 font-bold text-content">
                          {
                            Countries.find(
                              (c) =>
                                c.country_code ===
                                searchData.REGION?.toUpperCase(),
                            )?.country_name
                          }
                        </div>
                      </div>
                      <div className="text-14 leading-24 text-content dark:text-[#6B6B6C] text-opacity-50">
                        Region
                      </div>
                    </div>

                    <div className="space-y-[2px]">
                      <div className="text-14 leading-24 font-bold text-content">
                        {searchData.PROJECT_DR ?? "-"}
                      </div>
                      <div className="text-14 leading-24 text-content dark:text-[#6B6B6C] text-opacity-50">
                        <Popover
                          placement="bottom"
                          content={
                            <div className="w-[300px] text-12 leading-18 normal-case">
                              <div className="font-normal">
                                {t("LINKFINER_DR_TOOLTIP")}
                              </div>
                            </div>
                          }
                        >
                          <div className="flex items-center gap-1 max-w-fit">
                            {t("DR")}
                            <QuestionMarkCircleIcon
                              className="w-[14px] h-[14px] stroke-[#6B6B6C]"
                              strokeWidth={2.5}
                            />
                          </div>
                        </Popover>
                      </div>
                    </div>

                    <div className="space-y-[2px]">
                      <div className="text-14 leading-24 font-bold text-content">
                        {searchData.PROJECT_RD
                          ? formatNumber(searchData.PROJECT_RD, lang)
                          : "-"}
                      </div>
                      <div className="text-14 leading-24 text-content dark:text-[#6B6B6C] text-opacity-50">
                        <Popover
                          placement="bottom"
                          content={
                            <div className="w-[300px] text-12 leading-18 normal-case">
                              <div className="font-normal">
                                {t("LINKFINER_RD_TOOLTIP")}
                              </div>
                            </div>
                          }
                        >
                          <div className="flex items-center gap-1 max-w-fit">
                            {t("RD")}
                            <QuestionMarkCircleIcon
                              className="w-[14px] h-[14px] stroke-[#6B6B6C]"
                              strokeWidth={2.5}
                            />
                          </div>
                        </Popover>
                      </div>
                    </div>

                    <div className="space-y-[2px]">
                      <div className="text-14 leading-24 font-bold text-content">
                        {searchData.PROJECT_LD ?? "-"}
                      </div>
                      <div className="text-14 leading-24 text-content dark:text-[#6B6B6C] text-opacity-50">
                        <Popover
                          placement="bottom"
                          content={
                            <div className="w-[300px] text-12 leading-18 normal-case">
                              <div className="font-normal">
                                {t("LINKFINER_LD_TOOLTIP")}
                              </div>
                            </div>
                          }
                        >
                          <div className="flex items-center gap-1 max-w-fit">
                            {t("LD")}
                            <QuestionMarkCircleIcon
                              className="w-[14px] h-[14px] stroke-[#6B6B6C]"
                              strokeWidth={2.5}
                            />
                          </div>
                        </Popover>
                      </div>
                    </div>

                    <div className="space-y-[2px]">
                      <div className="text-14 leading-24 font-bold text-content">
                        {searchData?.PROJECT_RD && searchData?.PROJECT_LD
                          ? (
                              searchData?.PROJECT_RD! / searchData?.PROJECT_LD!
                            ).toFixed(2)
                          : "-"}
                      </div>
                      <div className="text-14 leading-24 text-content dark:text-[#6B6B6C] text-opacity-50">
                        <Popover
                          placement="bottom"
                          content={
                            <div className="w-[300px] text-12 leading-18 normal-case">
                              <div className="font-normal">
                                {t("LINKFINER_RL_TOOLTIP")}
                              </div>
                            </div>
                          }
                        >
                          <div className="flex items-center gap-1 max-w-fit">
                            {t("R/L")}
                            <QuestionMarkCircleIcon
                              className="w-[14px] h-[14px] stroke-[#6B6B6C]"
                              strokeWidth={2.5}
                            />
                          </div>
                        </Popover>
                      </div>
                    </div>

                    <div className="space-y-[2px]">
                      <div className="text-14 leading-24 font-bold text-content">
                        {searchData.PROJECT_DA ?? "-"}
                      </div>
                      <div className="text-14 leading-24 text-content dark:text-[#6B6B6C] text-opacity-50">
                        <Popover
                          placement="bottom"
                          content={
                            <div className="w-[300px] text-12 leading-18 normal-case">
                              <div className="font-normal">
                                {t("LINKFINER_DA_TOOLTIP")}
                              </div>
                            </div>
                          }
                        >
                          <div className="flex items-center gap-1 max-w-fit">
                            {t("DA")}
                            <QuestionMarkCircleIcon
                              className="w-[14px] h-[14px] stroke-[#6B6B6C]"
                              strokeWidth={2.5}
                            />
                          </div>
                        </Popover>
                      </div>
                    </div>

                    <div className="space-y-[2px]">
                      <div className="text-14 leading-24 font-bold text-content">
                        {searchData.PROJECT_SS ?? "-"}
                      </div>
                      <div className="text-14 leading-24 text-content dark:text-[#6B6B6C] text-opacity-50">
                        <Popover
                          placement="bottom"
                          content={
                            <div className="w-[300px] text-12 leading-18 normal-case">
                              <div className="font-normal">
                                {t("LINKFINER_SPS_TOOLTIP")}
                              </div>
                            </div>
                          }
                        >
                          <div className="flex items-center gap-1 max-w-fit">
                            {t("SPS")}
                            <QuestionMarkCircleIcon
                              className="w-[14px] h-[14px] stroke-[#6B6B6C]"
                              strokeWidth={2.5}
                            />
                          </div>
                        </Popover>
                      </div>
                    </div>

                    <div className="space-y-[2px]">
                      <div className="text-14 leading-24 font-bold text-content">
                        {searchData.PROJECT_SI ?? "-"}
                      </div>
                      <div className="text-14 leading-24 text-content dark:text-[#6B6B6C] text-opacity-50">
                        <Popover
                          placement="bottom"
                          content={
                            <div className="w-[300px] text-12 leading-18 normal-case">
                              <div className="font-normal">
                                {t("LINKFINER_SI_TOOLTIP")}
                              </div>
                            </div>
                          }
                        >
                          <div className="flex items-center gap-1 max-w-fit">
                            {t("SI")}
                            <QuestionMarkCircleIcon
                              className="w-[14px] h-[14px] stroke-[#6B6B6C]"
                              strokeWidth={2.5}
                            />
                          </div>
                        </Popover>
                      </div>
                    </div>
                  </div>

                  {/* Traffic,  Tags and categories */}
                  <div className="space-y-[24px]">
                    <div className="space-y-[2px]">
                      <div className="text-14 leading-24 font-bold text-content">
                        {searchData.PROJECT_TRAFFIC ?? "-"}
                      </div>
                      <div className="text-14 leading-24 text-content dark:text-[#6B6B6C] text-opacity-50">
                        <Popover
                          placement="bottom"
                          content={
                            <div className="w-[300px] text-12 leading-18 normal-case">
                              <div className="font-normal">
                                {t("LINKFINER_TRAFFIC_TOOLTIP")}
                              </div>
                            </div>
                          }
                        >
                          <div className="flex items-center gap-1 max-w-fit">
                            {t("Traffic")}
                            <QuestionMarkCircleIcon
                              className="w-[14px] h-[14px] stroke-[#6B6B6C]"
                              strokeWidth={2.5}
                            />
                          </div>
                        </Popover>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="text-14 leading-24 font-bold text-content">
                        Tags
                      </div>
                      <div className="flex flex-wrap gap-x-[8px]">
                        {searchData?.TARGET_TAGS?.split(", ").map(
                          (tag: string) => (
                            <div
                              key={tag}
                              className={
                                "text-14 leading-24 text-content dark:text-[#6B6B6C]"
                              }
                            >
                              #{t(tag.toLowerCase())}
                            </div>
                          ),
                        )}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="text-14 leading-24 font-bold text-content">
                        {t("Categories")}
                      </div>
                      <div className="flex flex-wrap gap-[8px]">
                        {searchData?.TARGET_CATEGORIES?.split(", ").map((c) => (
                          <div
                            key={c}
                            className={clsx(
                              "h-[22px] px-[8px] rounded-full border dark:border-[#6B6B6C] text-10 font-semibold text-content dark:text-[#6B6B6C] flex items-center justify-center",
                              inter.className,
                            )}
                          >
                            {t(c)}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-8 flex-1">
              <div className="transition-common h-full bg-white dark:bg-[#FFFFFF0D] border border-[#E5E7EB] dark:border-[#FFFFFF1A] flex flex-col gap-[16px] rounded-[12px]">
                <div className="text-14 py-[24px] px-[24px] leading-24 font-bold text-content">
                  {t("Competitors")}
                </div>

                <CompetitorsTable competitors={competitors} />
              </div>
            </div>
          </div>

          <div className="transition-common flex-1 bg-white dark:bg-[#FFFFFF0D] border border-[#E5E7EB] dark:border-[#FFFFFF1A] rounded-[12px]">
            <div className="py-[24px] px-[24px] text-14 font-bold flex items-center text-content">
              {t("Keyword Rankings")}
            </div>

            {/* Keyword Toggle Buttons */}
            <div className="px-[24px] pb-[24px] flex flex-wrap gap-2 items-center text-content">
              {keywords.map((item, i) => (
                <Button
                  key={i}
                  size="small"
                  onClick={() => setActiveKeywordData(item)}
                  className={clsx(
                    "text-content !font-semibold hover:!text-[#FFF] dark:hover:!text-[#333741] dark:border-[#333741] hover:!border-[#3D50EA] dark:hover:!border-[#e1ff00] hover:!bg-[#3D50EA] dark:hover:!bg-[#e1ff00] !rounded-md",
                    {
                      "border border-[#3D50EA] dark:border-[#e1ff00] !text-[#FFF] dark:!text-[#333741] bg-[#3D50EA] dark:bg-[#e1ff00] !font-semibold":
                        activeKeywordData.KEYWORD === item.KEYWORD,
                    },
                  )}
                >
                  <span className="text-12">{item.KEYWORD}</span>
                </Button>
              ))}
            </div>

            {/* Semi-circular diagram */}
            <div className="grid grid-cols-2 gap-[24px] px-[24px] pb-[24px] ">
              <div className="transition-common border border-[#E5E7EB] dark:border-[#FFFFFF1A] p-[24px] pb-[30px] rounded-[12px] flex justify-center items-center">
                <div className="relative flex justify-center items-center px-[7px]">
                  <SemiCircleProgressBar
                    progress={
                      activeKeywordData?.PROJECT_RANK! > 0 &&
                      activeKeywordData?.TARGET_RANK! < 31
                        ? Math.max(
                            0,
                            Math.ceil(
                              100 -
                                ((activeKeywordData?.PROJECT_RANK! - 1) / 29) *
                                  100,
                            ),
                          )
                        : 0
                    }
                    size={240}
                    strokeWidth={20}
                    endColor="#156EF6"
                    startColor="#156EF6"
                    strokeColor={darkMode ? "#FFFFFF1A" : "#f0f4f8"}
                  />
                  <div className="flex flex-col justify-center items-center absolute top-[52px]">
                    <div className="text-[48px] text-content font-bold leading-[42px]">
                      {activeKeywordData.PROJECT_RANK || "-"}
                    </div>
                    <div className="mt-[4px] text-14 text-content dark:text-white text-opacity-50 leading-24">
                      {t("Current Position")}
                    </div>
                  </div>
                  <div className="text-[9px] text-content dark:text-white text-opacity-50 absolute left-0 -bottom-[20px] w-full flex items-center justify-between">
                    <div>
                      {t("30th")} {t("Position")}
                    </div>
                    <div>
                      {t("1st")} {t("Position")}
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative transition-common  border border-[#E5E7EB] dark:border-[#FFFFFF1A] p-[24px] pb-[30px] rounded-[12px] flex justify-center items-center">
                <div className="relative flex justify-center items-center px-[7px]">
                  <SemiCircleProgressBar
                    progress={
                      activeKeywordData?.TARGET_RANK! > 0 &&
                      activeKeywordData?.TARGET_RANK! < 31
                        ? Math.max(
                            0,
                            Math.ceil(
                              100 -
                                ((activeKeywordData?.TARGET_RANK! - 1) / 29) *
                                  100,
                            ),
                          )
                        : 0
                    }
                    size={240}
                    strokeWidth={20}
                    endColor="#00D722"
                    startColor="#00D722"
                    strokeColor={darkMode ? "#FFFFFF1A" : "#f0f4f8"}
                  />
                  <div className="flex flex-col justify-center items-center absolute top-[52px]">
                    <div className="text-[48px] text-content font-bold leading-[42px] relative">
                      {activeKeywordData.TARGET_RANK || "-"}

                      <div
                        className={clsx(
                          "text-[#00D722] text-16 font-bold absolute -top-[15px] -right-[32px]",
                          inter.className,
                          {
                            hidden:
                              activeKeywordData?.TARGET_RANK! -
                                activeKeywordData?.PROJECT_RANK! <
                              1,
                          },
                        )}
                      >
                        +
                        {activeKeywordData?.TARGET_RANK! -
                          activeKeywordData?.PROJECT_RANK!}
                      </div>
                    </div>
                    <div className="mt-[4px] text-14 text-content dark:text-white text-opacity-50 leading-24">
                      {t("Target Position")}
                    </div>
                  </div>
                  <div className="text-[9px] text-content dark:text-white text-opacity-50 absolute left-0 -bottom-[20px] w-full flex items-center justify-between">
                    <div>
                      {t("30th")} {t("Position")}
                    </div>
                    <div>
                      {t("1st")} {t("Position")}
                    </div>
                  </div>
                </div>
                <Popover
                  placement="bottom"
                  content={
                    <div className="w-[300px] text-12 leading-18 normal-case">
                      <div className="font-normal">
                        {t(
                          "The target position is an estimate of the minimum Google position that can be achieved through pure link building. It is based on the domain rating (DR) and the number of referring domains (RD)",
                        )}
                      </div>
                    </div>
                  }
                >
                  <QuestionMarkCircleIcon
                    className="w-[14px] h-[14x] absolute top-2 right-2 stroke-[#6B6B6C]"
                    strokeWidth={2.5}
                  />
                </Popover>
              </div>
            </div>

            <div className="gap-[32px] flex flex-col">
              <SerpResultsTable
                keywords={keywords}
                activeKeyword={activeKeywordData?.KEYWORD!}
              />
            </div>
          </div>
        </div>

        <AiResultTableView
          isExplicitSearch={searchData?.IS_EXPLICIT_SEARCH ?? false}
          competitors={competitors}
        />

        {/* Julian Banner starts */}
        <div className="mt-[32px] transition-common bg-white dark:bg-[#FFFFFF0D] border border-[#E5E7EB] dark:border-[#FFFFFF1A] rounded-[12px] pt-[32px] px-[32px]">
          <div className="grid grid-cols-12">
            <div className="col-span-6 pb-[32px]">
              <h2 className="text-content text-[32px] font-semibold leading-[37px] mt-[32px]">
                {t(
                  "Are you unsure which backlinks are the right choice for your project?",
                )}
              </h2>
              <p className="text-[#94969C] mt-[32px] leading-[28px] text-[16px]">
                {t(
                  "Hello, my name is Julian! I'll help you discover the best backlink marketplace for your needs. Together we will develop a strategy that will successfully boost your website.",
                )}
              </p>
              <div className="flex gap-[18px] mt-[32px]">
                <Link
                  target="_blank"
                  href={
                    lang === "de"
                      ? "https://calendly.com/d/cpnv-wzq-ztc/personliches-beratungsgesprach"
                      : "https://calendly.com/d/cqkv-txq-9p9/personal-consultation"
                  }
                >
                  <button
                    style={{
                      transition: "width 0.5s ease-in forwards",
                    }}
                    className={clsx(
                      "rounded-[10px] p-[18px] text-white dark:text-[#151E34]  font-bold bg-[#3e4fea] dark:bg-[#E1FF00] hover:scale-[1.05]",
                    )}
                  >
                    {t("Book a consultation")}
                  </button>
                </Link>

                <button
                  id="launch-chat"
                  style={{
                    transition: "width 0.5s ease-in forwards",
                  }}
                  className={clsx(
                    "rounded-[10px] p-[18px] text-[#3e4fea] dark:text-[#E1FF00]  font-bold border border-[#3e4fea] dark:border-[#E1FF00] hover:scale-[1.05]",
                  )}
                >
                  {t("Start a Live Chat")}
                </button>
              </div>
            </div>
            <div className="col-span-6 flex justify-end items-end">
              <img
                src="/assets/png/Julian 1.png"
                alt="julian-linkbroker"
                className="w-7/12 object-contain"
              />
            </div>
          </div>
        </div>
        {/* Julian Banner ends */}
      </div>
    </>
  );
}

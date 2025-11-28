"use client";
import BasicMeta from "@/components/Others/BasicMeta";
import ProductsTable from "@/components/Tables/ProductsTable";
import { formatNumber } from "@/utils/functions";
import {
  ArrowUpIcon,
  MinusCircleIcon,
  PlusCircleIcon,
} from "@heroicons/react/24/outline";
import { ConfigProvider, Segmented, Tabs } from "antd";
import { useTranslations, useLocale } from "next-intl";
import Image from "next/image";
import React, { useState } from "react";
import styled from "styled-components";
import { Inter } from "next/font/google";
const inter = Inter({ subsets: ["latin"] });

interface IStyledAnsProps {
  showMore: any;
  index: number;
}

const StyledAns = styled.div<IStyledAnsProps>`
  height: ${(props) => (props.showMore === props.index ? "auto" : "0px")};
  transition: opacity 0.5s ease, visibility 0.5s linear;
  opacity: ${(props) => (props.showMore === props.index ? 1 : 0)};
`;

const StyledSegmented = styled(Segmented)`
  .ant-segmented-group {
    gap: 12px;
  }
  .ant-segmented-item {
    height: 40px;
    position: relative;

    display: flex;
    justify-content: center;
    align-items: center;
  }
  .ant-segmented-item:hover {
    height: 40px;
  }
  .ant-segmented-item-label {
    color: #475467;
    font-weight: 400;
  }
  .ant-segmented-item-selected {
    box-shadow: none;

    .ant-segmented-item-label {
      color: #475467;
      font-weight: 500;
    }
  }
  .ant-segmented-item-label {
    line-height: 40px;
    padding-left: 12px;
    padding-right: 12px;

    display: flex;
    justify-content: center;
    align-items: center;
  }
`;

const index = () => {
  const t = useTranslations("advertorial");
  const lang = useLocale();
  const [showMore, setShowMore] = useState(null);
  const [tab, setTab] = useState("PR_MEDIA");

  const TabsList = [
    {
      value: "PR_MEDIA",
      label: t("Media Offers"),
    },
    {
      value: "PR_HOMEPAGE",
      label: t("Homepage Featured"),
    },
  ];

  const toggleShowMore = (index: any) => {
    if (showMore === index) {
      setShowMore(null);
    } else {
      setShowMore(index);
    }
  };

 const faqs = [
    {
      question: t("faq_q1"),
      answer: <div className="text-[14px] leading-[24px]">{t("faq_a1")}</div>,
    },
    {
      question: t("faq_q2"),
      answer: (
        <div className="text-[14px] leading-[24px] space-y-3">
          <div>{t("faq_a2_intro")}</div>
          <ul className="list-disc list-inside font-bold">
            <li>{t("faq_a2_li1")}</li>
            <li>{t("faq_a2_li2")}</li>
            <li>{t("faq_a2_li3")}</li>
          </ul>
          <div>{t("faq_a2_outro")}</div>
        </div>
      ),
    },
    {
      question: t("faq_q3"),
      answer: <div className="text-[14px] leading-[24px]">{t("faq_a3")}</div>,
    },
    {
      question: t("faq_q4"),
      answer: <div className="text-[14px] leading-[24px]">{t("faq_a4")}</div>,
    },
    {
      question: t("faq_q5"),
      answer: <div className="text-[14px] leading-[24px]">{t("faq_a5")}</div>,
    },
    {
      question: t("faq_q6"),
      answer: <div className="text-[14px] leading-[24px]">{t("faq_a6")}</div>,
    },
    {
      question: t("faq_q7"),
      answer: <div className="text-[14px] leading-[24px]">{t("faq_a7")}</div>,
    },
  ];

  return (
    <div className={inter.className}>
      <BasicMeta title={t("Advertorials")} url="/advertorial" />

      <ConfigProvider
        theme={{
          token: {
            fontFamily: inter.style.fontFamily,
            borderRadius: 4,
          },
          components: {
            Button: {
              defaultBg: "#F5F8FA",
              defaultActiveBg: "#f1f4f6",
              defaultHoverBg: "#f1f4f6",
              defaultActiveColor: "#475467",
              defaultHoverColor: "#475467",
              fontSize: 12,
              fontWeightStrong: 500,
            },
            Segmented: {
              trackBg: "white",
              itemSelectedBg: "#F5F8FA",
              itemHoverBg: "#FAFBFC",
              itemActiveBg: "#F5F8FA",
            },
            Select: {
              colorTextPlaceholder: "#475467",
              fontSize: 12,
              fontWeightStrong: 500,
              selectorBg: "#F5F8FA",
            },
            Input: {
              colorTextPlaceholder: "#475467",
              fontSize: 12,
              fontWeightStrong: 500,
            },
            Table: {
              borderColor: "#EAECF0",
              headerBg: "white",
              headerSplitColor: "transparent",
              cellPaddingBlock: 16,
              cellPaddingInline: 24,
              rowHoverBg: "#FAFBFC",
            },
            Pagination: {
              itemActiveBg: "#F9FAFB",
              fontSize: 120,
            },
            Menu: {
              fontSize: 12,
              padding: 16,
              itemHeight: 34,
            },
          },
        }}
      >

        <div className="bg-white mt-[25px] min-h-[50px] px-[16px] py-[8px] rounded-[6px] flex items-center">
          <StyledSegmented
            options={TabsList.map((i) => ({
              ...i,
              label: t(i.label)
            }))}
            value={tab}
            onChange={(value) => {
              setTab(value as string);
            }}
          />
        </div>

        <Tabs activeKey={tab} tabBarStyle={{ display: "none" }}>
          <Tabs.TabPane key="PR_MEDIA">
            <ProductsTable section="PR_MEDIA" />
          </Tabs.TabPane>
          <Tabs.TabPane key="PR_HOMEPAGE">
            <ProductsTable section="PR_HOMEPAGE" />
          </Tabs.TabPane>
        </Tabs>

        <div className="bg-white rounded-[8px] w-full p-6 mt-[32px]">
          <div className="text-[40px] font-bold">
            <span className="text-[#2B456B]">
              {t("hero_title_1")}
            </span>
            <br />
            <span className="text-[#1A73E8]">
              {t("hero_title_2")}
            </span>
          </div>
          <div className="grid grid-cols-12 gap-4 mt-[42px]">
            <div className="col-span-6 bg-[#F5F8FA] py-8 rounded-md space-y-6 flex flex-col">
              <div className="space-y-6">
                <div className="font-semibold text-[#475467] px-6 text-[18px] leading-22">
                  {t("Exclusive partnerships for")} {t("maximum visibility")}
                </div>
                <div className="text-[14px] text-[#6D758F] px-6">
                  {t("pr_media_partnership")}{" "}
                  <span className="font-bold">{t("pr_highlight")}</span>
                </div>
              </div>
              <div className="flex flex-1 justify-end items-center">
                <Image
                  src={`/assets/svg/pr-content/products.svg`}
                  alt=""
                  width={400}
                  height={200}
                  className="w-[472px] h-[160px]"
                />
              </div>
            </div>
            <div className="col-span-6 bg-[#F5F8FA] pt-8 rounded-md space-y-6 ">
              <div className=" font-semibold text-[#475467] px-6 text-[18px] leading-22">
                {t("feat_strategy_title")}
              </div>
              <div className="text-[14px] text-[#6D758F] px-6">
                {t("pr_holistic_solution")}{" "}
                <span className="font-bold">{t("pr_seo_pr_combination")}</span>{" "}
                {t("pr_long_term_benefits")}
              </div>
              <Image
                src={`/assets/svg/pr-content/pr-seo.svg`}
                alt=""
                width={700}
                height={200}
                className="w-full rounded-b-md"
              />
            </div>
            <div className="col-span-4 bg-[#F5F8FA] pt-8 pb-4 rounded-md space-y-[18px]">
              <div className="font-semibold text-[#475467] px-6 text-[18px] leading-22">
                {t("feat_traffic_title")}
              </div>
              <div className="text-[14px] text-[#6D758F] px-6 leading-22">
                {t("pr_book_banner")}
                <span className="font-bold">{t("pr_increase_visibility")}</span>
                {t("pr_drive_traffic")}
              </div>
              <div className="text-[14px] text-[#6D758F] px-6 leading-22">
                {t(
"feat_traffic_desc_2"                )}
              </div>
              <div className="px-6">
                <div className="flex overflow-hidden flex-col p-3 bg-white rounded-lg max-w-[285px]">
                  <div className="flex flex-col w-full">
                    <div className="flex justify-between items-center w-full">
                      <div className="text-4xl font-semibold leading-none text-[#0080FF] whitespace-nowrap">
                        + {formatNumber(0.35, lang)}
                      </div>
                      <div className="text-xs font-bold tracking-wide leading-3 uppercase text-[#475467]">
                        <div>
                          {t("MILLION")} <br /> {t("IMPRESSIONS")}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2.5 items-center mt-1.5 w-full">
                      <div className="flex flex-col flex-1 shrink self-stretch my-auto w-full rounded-md basis-0">
                        <div className="flex flex-col items-start bg-[#E6E6E6] rounded-[20px]">
                          <div className="flex shrink-0 bg-[#0080FF] h-[5px] rounded-[20px] w-[95px]"></div>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col mt-1.5 w-full">
                      <div className="flex justify-between items-center w-full">
                        <div className="text-4xl font-semibold leading-none text-[#0080FF] whitespace-nowrap">
                          + {formatNumber(0.7, lang)}
                        </div>
                        <div className="text-xs font-bold tracking-wide leading-3 uppercase text-[#475467]">
                          <div>
                            {t("MILLION")} <br /> {t("IMPRESSIONS")}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2.5 items-center mt-1.5 w-full">
                        <div className="flex flex-col flex-1 shrink self-stretch my-auto w-full rounded-md basis-0">
                          <div className="flex flex-col items-start bg-[#E6E6E6] rounded-[20px]">
                            <div className="flex shrink-0 bg-[#0080FF] h-[5px] rounded-[20px] w-[190px]"></div>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col mt-1.5 w-full">
                        <div className="flex justify-between items-center w-full">
                          <div className="text-4xl font-semibold leading-none text-[#0080FF] whitespace-nowrap">
                            + {formatNumber(1.0, lang)}
                          </div>
                          <div className="text-xs font-bold tracking-wide leading-3 uppercase text-[#475467]">
                            <div>
                              {t("MILLION")} <br /> {t("IMPRESSIONS")}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2.5 items-center mt-1.5 w-full">
                          <div className="flex flex-col flex-1 shrink self-stretch my-auto w-full rounded-md basis-0">
                            <div className="flex flex-col bg-[#E6E6E6] rounded-[20px]">
                              <div className="flex shrink-0 bg-[#0080FF] h-[5px] rounded-[20px]"></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-span-4 bg-[#F5F8FA] pt-8 pb-4 rounded-md space-y-[18px] flex flex-col">
              <div className="space-y-[18px]">
                <div className=" font-semibold text-[#475467] px-6 text-[18px] leading-22">
                  {t("feat_homepage_title")}
                </div>
                <div className="text-[14px] text-[#6D758F] px-6 leading-22">
                  {t("pr_homepage_advertorials")}
                  <span className="font-bold">
                    {t("pr_prominently_visible")}
                  </span>
                  {t("pr_leading_publishers")}
                </div>
              </div>
              <div className="px-6 flex-1 flex items-center">
                <div className="space-y-[16px]">
                  <div className="text-[#369F17] text-14 bg-[#369F171A] rounded-3xl py-2 px-3 whitespace-nowrap max-w-min">
                    <span className="font-bold">{t("24_hours")}</span>{" "}
                    {t("on_homepage")}
                  </div>
                  <div className="text-[#369F17] text-14 bg-[#369F171A] rounded-3xl py-2 px-3 whitespace-nowrap max-w-min">
                    {t("Long-term")}{" "}
                    <span className="font-bold">{t("visibility")}</span>{" "}
                    {t("on_subpages")}
                  </div>
                  <div className="text-[#369F17] text-14 bg-[#369F171A] rounded-3xl py-2 px-3 whitespace-nowrap max-w-min">
                    <span className="font-bold">Performance</span> Report
                  </div>
                  <div className="text-[#369F17] text-14 bg-[#369F171A] rounded-3xl py-2 px-3 whitespace-nowrap max-w-min">
                    {t("pr_guaranteed")}{" "}
                    <span className="font-bold"> {t("pr_views")}</span>{" "}
                    {t("pr_or")}{" "}
                    <span className="font-bold"> {t("pr_impressions")}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-span-4 bg-[#F5F8FA] pt-8 pb-4 rounded-md space-y-[18px] flex flex-col">
              <div className="space-y-[18px]">
                <div className="font-semibold text-[#475467] px-6 text-[18px] leading-22">
                  {t(
                    "Our white-label reporting provides your clients with in-depth insights"
                  )}
                </div>
                <div className="text-[14px] text-[#6D758F] px-6 leading-22">
                  {t("pr_receive_reports")}
                  <span className="font-bold">{t("pr_kpis")}</span>
                </div>
              </div>
              <div className="pl-6 flex-1 flex items-center space-y-[16px]">
                <div className="flex flex-col w-full overflow-hidden">
                  <div className="flex overflow-hidden gap-5 items-end py-4 pl-4 w-full min-w-[400px] bg-white rounded-l-2xl">
                    <div className="flex flex-col flex-1 shrink w-full basis-0 min-w-[240px]">
                      <div className="text-lg font-medium leading-none text-[#6D758F]">
                        {t("Impressions")}
                      </div>
                      <div className="flex flex-col space-y-2 mt-2.5 w-full">
                        <div className="self-start text-4xl font-semibold leading-none text-[#475467]">
                          {formatNumber(1.42, lang)} {t("million")}
                        </div>
                        <div className="flex gap-2.5 items-center w-full text-lg font-medium leading-none relative">
                          <div className="flex gap-0.5 justify-center items-center self-stretch my-auto text-emerald-600 whitespace-nowrap">
                            <ArrowUpIcon className="w-4 h-4 stroke-[3px]" />
                            <div className="self-stretch my-auto">20%</div>
                          </div>
                          <div className="flex-1 shrink self-stretch my-auto basis-0 text-[#6D758F]">
                            {t("last month")}
                          </div>
                          <Image
                            src={`/assets/svg/pr-content/impression-chart.svg`}
                            alt=""
                            width={400}
                            height={200}
                            className="w-[154px] absolute right-0 -bottom-[16px]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* New section starts */}
        <section className="bg-white rounded-md p-8 mt-[32px]">
          <div className="text-[#475467] font-semibold text-[32px]">
            {t("So funktioniert's:")}
          </div>
          <div className="grid grid-cols-12 gap-[24px] mt-[28px]">
            <div className="bg-[#F5F8FA] col-span-4 py-[40px] px-[24px] rounded-lg">
              <div className="text-[48px] font-semibold text-[#475467] leading-[48px]">
                01
              </div>
              <div className="space-y-4 mt-[24px]">
                <div className="text-[#1A73E8] font-bold text-[20px] leading-[28px]">
                  {t("step_1_title")}
                </div>
                <div className="text-[#3F5779] text-[14px] font-normal leading-[22px]">
                  {t(
"step_1_desc"                  )}
                </div>
              </div>
            </div>

            <div className="bg-[#F5F8FA] col-span-4  py-[40px] px-[24px] rounded-lg">
              <div className="text-[48px] font-semibold text-[#475467] leading-[48px]">
                02
              </div>
              <div className="space-y-4 mt-[24px]">
                <div className="text-[#1A73E8] font-bold text-[20px] leading-[28px]">
                  {t("step_2_title")}
                </div>
                <div className="text-[#3F5779] text-[14px] font-normal leading-[22px]">
                  {t(
"step_2_desc"                  )}
                </div>
              </div>
            </div>

            <div className="bg-[#F5F8FA] col-span-4  py-[40px] px-[24px] rounded-lg">
              <div className="text-[48px] font-semibold text-[#475467] leading-[48px]">
                03
              </div>
              <div className="space-y-4 mt-[24px]">
                <div className="text-[#1A73E8] font-bold text-[20px] leading-[28px]">
                  {t("step_3_title")}
                </div>
                <div className="text-[#3F5779] text-[14px] font-normal leading-[22px]">
                  {t(
"step_3_desc"                  )}
                </div>
              </div>
            </div>

            <div className="bg-[#F5F8FA] col-span-6  py-[40px] px-[24px] rounded-lg">
              <div className="text-[48px] font-semibold text-[#475467] leading-[48px]">
                04
              </div>
              <div className="space-y-4 mt-[24px]">
                <div className="text-[#1A73E8] font-bold text-[20px] leading-[28px]">
                  {t("step_4_title")}
                </div>
                <div className="text-[#3F5779] text-[14px] font-normal leading-[22px]">
                  {t(
"step_4_desc"                  )}
                </div>
              </div>
            </div>

            <div className="bg-[#F5F8FA] col-span-6  py-[40px] px-[24px] rounded-lg">
              <div className="text-[48px] font-semibold text-[#475467] leading-[48px]">
                05
              </div>
              <div className="space-y-4 mt-[24px]">
                <div className="text-[#1A73E8] font-bold text-[20px] leading-[28px]">
                  {t("step_5_title")}
                </div>
                <div className="text-[#3F5779] text-[14px] font-normal leading-[22px]">
                  {t(
"step_5_desc"                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
        {/* New section ends */}

        {/* FAQ starts */}

        <div className="grid grid-cols-12 gap-6 mt-[32px]">
          <div className="col-span-8 text-content rounded-lg bg-white p-[24px]">
            <div>
              <div className="pb-2 text-20 font-semibold">
                {t("Frequently asked questions")}
              </div>
              <div className="text-[14px]">
                {t(
                  "We have summarised the most frequently asked questions about our link packages for you."
                )}
              </div>
            </div>

            <div className="divide-y">
              {faqs.map((item, index) => (
                <div
                  key={index}
                  className="py-[24px] flex gap-5 justify-between cursor-pointer"
                  onClick={() => toggleShowMore(index)}
                >
                  <div>
                    <div className="pb-2 text-[16px] leading-[28px] font-semibold">
                      {t(item.question)}
                    </div>

                    <StyledAns showMore={showMore} index={index}>
                      {item.answer}
                    </StyledAns>
                  </div>
                  <div>
                    {showMore === index ? (
                      <button>
                        <MinusCircleIcon className="w-5 h-5 stroke-[#98A2B3]" />
                      </button>
                    ) : (
                      <button>
                        <PlusCircleIcon className="w-5 h-5 stroke-[#98A2B3]" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="col-span-4">
            <div className="bg-[#1A2742] rounded-lg p-[24px] text-white h-[701px] relative">
              <div className="text-18 font-semibold">{t("Any Questions?")}</div>
              <div className="text-[15px] mt-2">
                {t(
                  "Simply write to us in the live chat and we will be happy to answer all your questions about our link packages."
                )}
              </div>
              <div className="mt-5 z-[2] absolute">
                <button
                  id="launch-chat"
                  className="text-[#1A2742] font-bold px-[24px] py-[8px] rounded-lg bg-[#E1FF00] hover:opacity-70"
                >
                  {t("Chat Now!")}
                </button>
              </div>
              <Image
                className="absolute bottom-0 right-0 w-[320px] z-10 rounded-lg"
                width={400}
                height={1200}
                alt=""
                src="/assets/png/Julian.png"
              />
            </div>
          </div>
        </div>
        {/* FAQ ends */}
      </ConfigProvider>
    </div>
  );
};

export default index;

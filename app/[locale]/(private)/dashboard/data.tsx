"use client";
import Button from "@/components/Customized/Button";
import ErrorBanner from "@/components/Customized/ErrorBanner";
import BasicMeta from "@/components/Others/BasicMeta";
import ProductsTable from "@/components/Tables/ProductsTable";
import { Alert, ConfigProvider, Segmented, Tabs } from "antd";
import {
  CaretDownOutlined,
  CloseOutlined,
  PlayCircleOutlined,
  QuestionCircleOutlined,
} from "@ant-design/icons";
import { useLocale, useTranslations } from "next-intl";
import { Inter } from "next/font/google";
import { Link } from "@/i18n/routing";
import { useState } from "react";
import styled from "styled-components";
import {
  ArrowDownIcon,
  ArrowUpRightIcon,
  ChevronDownIcon,
} from "@heroicons/react/24/outline";
import {
  AiBadgeIcon,
  ArrowRightIcon,
  ExportIcon,
  ExportIcon2,
  PlusCircleIcon,
  PrimeIcon,
  TrendUpIcon,
} from "@/components/Icons";
import Image from "next/image";
import BlackWeekBanner from "@/components/Others/BlackWeekBanner";
import NewYearBonus from "@/components/Others/NewYearBonus";
import ProjectTabs from "./ProjectTabs";
import DashboardCards from "./DashboardCards";
import DashboardOverview from "./DashboardOverview";
import DashboardLearningNews from "./DashboardLearningNews";
const inter = Inter({ subsets: ["latin"] });

const HeadingText = styled.div`
  font-size: 40px;
  font-weight: 700;
  line-height: 50px;
  letter-spacing: -0.8px;

  background: linear-gradient(180deg, #f8f5ff 0%, #bcabf3 100%);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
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

export default function dashboard() {
  const t = useTranslations("Dashboard");
  const lang = useLocale();

  const [tab, setTab] = useState("DEALS");
  const TabsList = [
    {
      value: "DEALS",
      label: "Deals",
    },
    {
      value: "EXPLICIT_DEALS",
      label: "Special Topics Deals",
    },
  ];

  return (
    <div>
      <BasicMeta title="Dashboard" />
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
            Checkbox: {
              colorBorder: "var(--color-border-2) !important",
            },
          },
        }}
      >
        <div className="grid grid-cols-12 gap-x-[34px]">
          <ErrorBanner
            containerProps={{
              className: "col-span-12 rounded-lg overflow-hidden",
            }}
          />
          {/* <div className="col-span-12 bg-[#151E34] rounded-[8px] p-[35px] flex items-center justify-between gap-[32px] relative overflow-hidden">

          {/* <BlackWeekBanner noMargin /> */}

          {/* <NewYearBonus /> */}

          {/* <div className="col-span-12 bg-[#151E34] rounded-[8px] p-[35px] flex items-center justify-between gap-[32px] relative overflow-hidden">
            <div>
              <HeadingText>
                {lang === "de" ? (
                  <>
                    Entdecke das Linkbuilding der
                    <br />
                    nächsten Generation.
                  </>
                ) : (
                  <>
                    Discover the next generation of <br /> link building.
                  </>
                )}
              </HeadingText>

              <div className="w-[500px] mt-[30px] text-14 leading-5 text-[#E6E8EA]">
                {t("hero_text")}
                <br />
                <br />
                {t("our")}{" "}
                <span className="font-bold">
                  <span className="text-[#E1FF00]">Link</span>finder Ai
                </span>{" "}
                {t("automated_text")}
              </div>

              <div className="mt-[38px] flex items-center gap-[24px]">
                <Link href="/linkfinder-ai">
                  <Button
                    $color="#E1FF00"
                    className="w-[185px] h-[44px] text-[#1A2742] text-14 font-semibold border-0"
                  >
                    {t("Try it now!")}
                  </Button>
                </Link>
              </div>
            </div>

            <div className="flex-1 w-full h-full relative">
              <iframe
                width={480}
                height={270}
                className="w-full rounded-[12px] absolute z-[2] top-[50%] translate-y-[-50%] left-0"
                src="https://www.youtube.com/embed/qgfVxmVI7Hg?autoplay=0&controls=1&modestbranding=1&rel=0"
                title="YouTube video player"
                frameBorder={0}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>

            <img
              src="/assets/svg/ai-search-bg.svg"
              alt="background"
              className="absolute -top-[80px] -right-[160px]"
            />
          </div> */}

          {/* CTA */}
          <div className="col-span-12">
            <Alert
              message={
                <div className="">
                  <div className="text-[#3E4FEA] font-semibold leading-6 text-[16px]">
                    {t("Stay up to date with the latest news and updates")}
                  </div>
                  <div className="font-normal text-[#2B456B] leading-6 text-[16px]">
                    {t(
                      "Lorem ipsum dolor sit amet consectetur odio nunc adipiscing viverra."
                    )}
                  </div>
                </div>
              }
              type="success"
              className="w-full border-[#3E4FEA]! bg-white! px-8! py-3! rounded-[100px]!"
              action={
                <Button
                  type="primary"
                  className="rounded-[42px]! h-12! text-[16px]"
                >
                  Call to action
                </Button>
              }
              closeIcon={
                <CloseOutlined className="text-[20px] pl-2! text-[#2B456B]!" />
              }
              closable
            />
          </div>

          {/* Welcome */}
          <div className="col-span-12 grid grid-cols-2 gap-8 py-8 mt-16">
            <div className="font-medium text-[48px] leading-[120%] text-[#2B456B]">
              Welcome Mats! Enjoy buying backlinks, more efficiently than ever.
            </div>
            <div className="p-8 space-y-6">
              <div className="text-[16px]">
                Eine neue Plattform kann überwältigend sein. Deshalb haben wir
                ein Tour Video für dich aufgenommen. Oder buche dir jetzt ein
                persönliches Einlaitungsgespräch.
              </div>

              <div className="flex gap-4">
                <Button
                  type="primary"
                  icon={<PlayCircleOutlined />}
                  className="rounded-[42px]! h-12! font-medium text-[16px]"
                >
                  View Marketplace Tour
                </Button>
                <Button
                  type="default"
                  icon={<QuestionCircleOutlined />}
                  className="rounded-[42px]! h-12! text-[16px]"
                >
                  Book a call
                </Button>
              </div>
            </div>
          </div>

          {/* Project */}
          <div className="col-span-12 grid grid-cols-2 gap-8">
            {/* Projects */}
            <div className="p-8 rounded-[20px] bg-white space-y-8">
              <div className="flex justify-between items-center">
                <div className="font-medium text-[24px] leading-[100%]">
                  <div className="relative">
                    <span className="mr-0.5">{"Projects"}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    type="primary"
                    shape="round"
                    $color="#F5F8FA"
                    className="h-[42px]! flex items-center justify-center z-1 text-[#2B456B]"
                  >
                    <div className="flex gap-1 items-center">
                      <TrendUpIcon />
                      <span className="text-[16px] font-medium">
                        {" "}
                        Detailed Analytics
                      </span>
                    </div>
                  </Button>
                  <Button
                    type="primary"
                    shape="circle"
                    $color="#F5F8FA"
                    className="w-[42px]! h-[42px]! flex items-center justify-center z-1"
                    icon={<ArrowRightIcon className="w-3" />}
                  />
                </div>
              </div>
              <ProjectTabs />
            </div>
            <div className="flex flex-col gap-8">
              {/* Linkfinder */}
              <div className="p-8 rounded-[20px] bg-[#0C111D] h-[324px] relative">
                <div className="flex justify-between items-center">
                  <div className="text-[#E1FF00] font-medium text-[24px] leading-[100%]">
                    <div className="relative">
                      <span className="mr-0.5">{"Linkfinder"}</span>
                      <AiBadgeIcon
                        darkMode
                        className="absolute -right-[22px] top-[2px]"
                      />
                    </div>
                  </div>
                  <Button
                    type="primary"
                    shape="circle"
                    $color="#E1FF00"
                    className="w-[42px]! h-[42px]! flex items-center justify-center z-1"
                    icon={<ArrowRightIcon className="w-3" />}
                  />
                </div>
                <div className="text-[16px] leading-[120%] w-[242px] text-white mt-6">
                  Best backlink recommendations in seconds
                </div>
                <Image
                  width={316}
                  height={272}
                  src="/assets/svg/linkfinder-dashboard-illustration.svg"
                  alt="illustration"
                  className="absolute bottom-0 right-0"
                />
                <div
                  style={{
                    background:
                      "radial-gradient(47.4% 47.4% at 50% 50%, rgba(62, 79, 234, 0.172) 50.22%, rgba(62, 79, 234, 0) 75.96%)",
                  }}
                  className="w-[642px] h-[578px] absolute -bottom-[142px] -right-[72px] rounded-full blur-[15px]"
                ></div>
                <div className="left-8 bottom-8 absolute w-[68px] flex flex-col items-center gap-2">
                  <Button
                    type="primary"
                    shape="circle"
                    $color="#FFFFFF4D"
                    className="w-12! h-12! flex items-center justify-center"
                    icon={
                      <PlusCircleIcon className="w-[21.5px] h-[21.5px] stroke-white" />
                    }
                  />
                  <div className="text-white text-12 leading-[18px]">
                    Add project
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8">
                {/* Backlinks */}
                <div className="bg-white p-8 rounded-[20px]">
                  <div className="flex justify-between items-center">
                    <div className="font-medium text-[24px] leading-[100%]">
                      Backlinks
                    </div>
                    <Button
                      type="primary"
                      shape="circle"
                      size="small"
                      $color="#F5F8FA"
                      icon={
                        <ArrowRightIcon className="w-5 stroke-[#2B456B]!" />
                      }
                    />
                  </div>
                  <div className="mt-6 space-y-3 space-x-3 flex flex-wrap">
                    {[
                      "Gesamtes Portfolio",
                      <PrimeIcon className="h-[17px] w-[50px]" />,
                      "Deals",
                      "New",
                      "Special Topics",
                      "Nofollow",
                    ].map((item, index) => (
                      <div
                        className="py-[5px] px-3 flex gap-[3px] bg-[#F5F8FA] rounded-[30px] max-w-min max-h-[34px]"
                        key={index}
                      >
                        <div className="text-[#2B456B] text-[12px] leading-6 font-medium whitespace-nowrap flex items-center">
                          {item}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                {/* Deals */}
                <div className="bg-white p-8 rounded-[20px]">
                  <div className="flex justify-between items-center">
                    <div className="font-medium text-[24px] leading-[100%]">
                      Deals
                    </div>
                    <Button
                      type="primary"
                      shape="circle"
                      size="small"
                      $color="#F5F8FA"
                      icon={
                        <ChevronDownIcon className="w-5 stroke-[#2B456B]!" />
                      }
                    />
                  </div>
                  <div className="mt-6 space-y-3 space-x-3 flex flex-wrap">
                    {[
                      "rhein-lahn-info.de",
                      "arzttermine.de",
                      "justeo.fr",
                      "moneycab.com",
                    ].map((item, index) => (
                      <div
                        className="py-[5px] px-3 flex gap-[3px] bg-[#F5F8FA] rounded-[30px] max-w-min max-h-[34px]"
                        key={index}
                      >
                        <div className="text-[#2B456B] text-[12px] leading-6 font-medium whitespace-nowrap">
                          {item}
                        </div>
                        <div className="text-[#079455] text-[12px] leading-6 font-normal whitespace-nowrap">
                          -15%
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/*  

          <div className="col-span-12 bg-white min-h-[50px] px-[16px] py-[8px] rounded-[6px] flex items-center">
            <StyledSegmented
              options={TabsList.map((i) => ({
                ...i,
                label: typeof i.label == "string" ? t(i.label) : i.label,
              }))}
              value={tab}
              onChange={(value) => {
                setTab(value as string);
              }}
            />
          </div>

          <div className="col-span-12 bg-white rounded-[8px] relative">
            <div className="py-5 px-6 text-16 font-semibold text-content">
              {t("Deals")}
            </div>
            <hr className="w-full border-gray-100" />
            <Tabs
              activeKey={tab}
              tabBarStyle={{ display: "none" }}
              items={[
                {
                  key: "DEALS",
                  label: "Deals", // label is required but hidden by your style
                  children: (
                    <ProductsTable
                      section="DEALS"
                      hideFilters={true}
                      hidePagination={false}
                    />
                  ),
                },
                {
                  key: "EXPLICIT_DEALS",
                  label: "Explicit Deals",
                  children: (
                    <ProductsTable
                      section="EXPLICIT_DEALS"
                      hideFilters={true}
                      hidePagination={false}
                      />
                  ),
                },
              ]}
            />
            </div>

            */}
        </div>
        <DashboardCards />
        <DashboardOverview/>
        <DashboardLearningNews />
      </ConfigProvider>
    </div>
  );  
}

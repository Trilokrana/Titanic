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
import { useEffect, useState, useRef } from "react";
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
import OrdersAndTodos from "./OrdersAndTodos";
import DashboardLearningNews from "./DashboardLearningNews";
import Axios from "@/utils/axios";
import Favicon from "@/components/Customized/Favicon";
import { extractDomain, truncate } from "@/utils/functions";
import { useShared } from "@/context/SharedContext";
import { hasRolePermission } from "@/utils/functions";
import { EmptyIllustration } from "@/components/Customized/Illustrations";
const inter = Inter({ subsets: ["latin"] });

// Interfaces
interface Project {
  PROJECT: string;
  THUMBNAIL: string | null;
}

interface LinkfinderItem {
  ID: string | number;
  PROJECT: string;
}

interface DealItem {
  DOMAIN: string;
  SALE: number;
}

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
  const { customer } = useShared();

  const t = useTranslations("Dashboard");
  const lang = useLocale();

  const [tab, setTab] = useState("DEALS");
  const [projects, setProjects] = useState<Project[]>([]);
  const [linkfinderData, setLinkfinderData] = useState<LinkfinderItem[] | null>(
    null
  );
  const [dealsData, setDealsData] = useState<DealItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingExtras, setLoadingExtras] = useState(false);
  const dealsRef = useRef<HTMLDivElement>(null);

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

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await Axios.get("/api/v2/dashboard/get-dashboard-projects");
      console.log("Projects:", res.data.data);
      setProjects(res.data.data);
    } catch (error) {
      console.error("Error fetching projects:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchExtras = async () => {
    try {
      setLoadingExtras(true);
      const res = await Axios.get("/api/v2/dashboard/get-dashboard-extras");
      setLinkfinderData(res.data.linkfinderData);
      setDealsData(res.data.dealsData);
    } catch (error) {
      console.error("Error fetching extras:", error);
    } finally {
      setLoadingExtras(false);
    }
  };

  const handleCreateProject = async (project: string) => {
    try {
      setLoading(true);
      await Axios.post("/api/v2/dashboard/create-dashboard-project", {
        project,
      });
      setProjects([]);
      fetchProjects();
    } catch (error) {
      console.error("Error creating project:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
    fetchExtras();
  }, []);
  // Show coming soon for non-admins
  if (!hasRolePermission(customer, "ADMIN")) {
    return (
      <div>
        <BasicMeta title="Dashboard" />
        <div className="border border-[#DEE8F4] bg-white rounded-lg h-[calc(100vh-170px)] flex flex-col items-center justify-center">
          <EmptyIllustration />
          <div className="text-primary text-20 font-semibold mt-5">
            {t("Coming Soon")}
          </div>
          <div className="mt-3 text-gray-600 text-14 font-normal max-w-[480px] text-center mb-8">
            {t("ComingSoonMessage")}
          </div>
        </div>
      </div>
    );
  }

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

          {/* <BlackWeekBanner noMargin /> */}

          {/* <NewYearBonus /> */}

          {/* CTA */}
          {/* <div className="col-span-12">
            <Alert
              message={
                <div className="">
                  <div className="text-[#3E4FEA] font-semibold leading-6 text-[16px]">
                    {"Stay up to date with the latest news and updates"}
                  </div>
                  <div className="font-normal text-[#2B456B] leading-6 text-[16px]">
                    {
                      "Lorem ipsum dolor sit amet consectetur odio nunc adipiscing viverra."
                    }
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
          </div> */}

          {/* Welcome */}
          <div className="col-span-12 grid grid-cols-2 gap-8 py-8">
            <div className="font-medium text-[48px] leading-[120%] text-[#2B456B]">
              Welcome {customer?.FNAME}! Enjoy buying backlinks, more
              efficiently than ever.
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

          {/* Data */}
          <div className="col-span-12 grid grid-cols-2 gap-8">
            {/* Projects */}
            <div className="p-8 rounded-[20px] bg-white space-y-4">
              <div className="flex justify-between items-center">
                <div className="font-medium text-[24px] leading-[100%]">
                  <div className="relative">
                    <span className="mr-0.5">{"Projects"}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Link href={"/projects"}>
                    <Button
                      type="primary"
                      shape="circle"
                      $color="#F5F8FA"
                      className="w-[42px]! h-[42px]! flex items-center justify-center z-1"
                      icon={<ArrowRightIcon className="w-3" />}
                    />
                  </Link>
                </div>
              </div>
              <ProjectTabs
                loading={loading}
                projects={projects}
                handleCreateProject={async (project: string) => {
                  handleCreateProject(project);
                }}
              />
            </div>

            <div className="grid grid-rows-[1fr_1fr] gap-8 h-full">
              {/* Linkfinder */}
              <div className="p-8 rounded-[20px] bg-[#0C111D]  relative">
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
                  <Link href={"/linkfinder-ai"}>
                    <Button
                      type="primary"
                      shape="circle"
                      $color="#E1FF00"
                      className="w-[42px]! h-[42px]! flex items-center justify-center z-1"
                      icon={<ArrowRightIcon className="w-3" />}
                    />
                  </Link>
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

                <div className="left-8 bottom-8 absolute w-[68px] flex items-center gap-2">
                  {linkfinderData &&
                    linkfinderData?.map((item: any, index: number) => (
                      <Link href={`/linkfinder-ai/${item.ID}`} key={index}>
                        <div className="flex flex-col items-center gap-2">
                          <Favicon
                            target={item.PROJECT}
                            className="h-[48px] w-[48px]  rounded-full z-10 text-content"
                          />
                          <div className="text-[#8A8D95] text-[11px] text-center whitespace-nowrap font-medium z-10">
                            {truncate(extractDomain(item.PROJECT), 14)}
                          </div>
                        </div>
                      </Link>
                    ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 ">
                {/* Backlinks */}
                <div className="bg-white p-8 rounded-[20px] h-full self-stretch">
                  <div className="flex justify-between items-center">
                    <div className="font-medium text-[24px] leading-[100%]">
                      Backlinks
                    </div>
                    <Link href={"/backlinks"}>
                      <Button
                        type="primary"
                        shape="circle"
                        size="small"
                        $color="#F5F8FA"
                        icon={
                          <ArrowRightIcon className="w-5 stroke-[#2B456B]!" />
                        }
                      />
                    </Link>
                  </div>
                  <div className="mt-6 space-y-3">
                    <div className="py-[5px] px-3 flex gap-[3px] bg-[#F5F8FA] rounded-[30px] max-w-min max-h-[34px]">
                      <div className="text-[#2B456B] text-[12px] leading-6 font-medium whitespace-nowrap flex items-center">
                        Gesamtes Portfolio
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="py-[5px] px-3 flex gap-[3px] bg-[#F5F8FA] rounded-[30px] max-w-min max-h-[34px]">
                        <div className="text-[#2B456B] text-[12px] leading-6 font-medium whitespace-nowrap flex items-center">
                          <PrimeIcon className="h-[17px] w-[50px]" />
                        </div>
                      </div>
                      <div className="py-[5px] px-3 flex gap-[3px] bg-[#F5F8FA] rounded-[30px] max-w-min max-h-[34px]">
                        <div className="text-[#2B456B] text-[12px] leading-6 font-medium whitespace-nowrap flex items-center">
                          Deals
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="py-[5px] px-3 flex gap-[3px] bg-[#F5F8FA] rounded-[30px] max-w-min max-h-[34px]">
                        <div className="text-[#2B456B] text-[12px] leading-6 font-medium whitespace-nowrap flex items-center">
                          New
                        </div>
                      </div>
                      <div className="py-[5px] px-3 flex gap-[3px] bg-[#F5F8FA] rounded-[30px] max-w-min max-h-[34px]">
                        <div className="text-[#2B456B] text-[12px] leading-6 font-medium whitespace-nowrap flex items-center">
                          Special Topics
                        </div>
                      </div>
                    </div>

                    <div className="py-[5px] px-3 flex gap-[3px] bg-[#F5F8FA] rounded-[30px] max-w-min max-h-[34px]">
                      <div className="text-[#2B456B] text-[12px] leading-6 font-medium whitespace-nowrap flex items-center">
                        Nofollow
                      </div>
                    </div>
                  </div>
                </div>
                {/* Deals */}
                <div className="bg-white p-8 rounded-[20px] h-full">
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
                      onClick={() => {
                        dealsRef.current?.scrollIntoView({
                          behavior: "smooth",
                          block: "start",
                        });
                      }}
                    />
                  </div>
                  <div className="mt-6 space-y-3">
                    {dealsData?.map((item: any, index: number) => (
                      <div
                        className="py-[5px] px-3 flex gap-[4px] bg-[#F5F8FA] rounded-[30px] max-w-min max-h-[34px]"
                        key={index}
                      >
                        <div className="text-[#2B456B] text-[12px] leading-6 font-medium whitespace-nowrap">
                          {item.DOMAIN}
                        </div>
                        <div className="text-[#079455] text-[12px] leading-6 font-normal whitespace-nowrap">
                          -{item.SALE}%
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-span-12 mt-8">
            <DashboardCards />
          </div>

          <div className="col-span-12 mt-8">
            <OrdersAndTodos />
          </div>

          <div className="col-span-12 mt-8">
            <DashboardLearningNews />
          </div>
        </div>

        <div
          className="col-span-12 bg-white rounded-[8px] relative mt-[48px]"
          ref={dealsRef}
        >
          <div className="py-5 px-6 text-16 font-semibold text-content">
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
          <hr className="w-full border-gray-100" />
          <Tabs
            activeKey={tab}
            tabBarStyle={{ display: "none" }}
            items={[
              {
                key: "DEALS",
                label: "Deals",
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
      </ConfigProvider>
    </div>
  );
}

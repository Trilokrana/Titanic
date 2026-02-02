"use client";
import SemiCircleProgressBar from "@/components/Customized/SemiCircleProgressBar";
import { PlusCircleIcon } from "@/components/Icons";
import { Input, message, Tabs, Spin, Button, Tooltip } from "antd";
import dynamic from "next/dynamic";
import React, { useState, useEffect, useMemo, useCallback } from "react";
import styled from "styled-components";
import {
  DashboardChatGptIcon,
  DashboardCopilotIcon,
  DashboardGeminiIcon,
  DashboardInfoIcon,
  DashboardOverviewIcon,
  DashboardPerplexityIcon,
} from "./icons";
import Show from "@/components/Others/Show";
import Image from "next/image";
import Axios from "@/utils/axios";
import clsx from "clsx";
import Favicon from "@/components/Customized/Favicon";
import { useTranslations } from "next-intl";
const DashboardTrafficChart = dynamic(() => import("./DashboardTrafficChart"), {
  ssr: false,
});

const StyledTab = styled(Tabs)`
  .ant-tabs-tab {
    background: transparent !important;
    border: 1px solid transparent !important;
    border-bottom: none !important;
    padding: 12px !important;
    border-radius: 20px 20px 0px 0 !important;
  }
  .ant-tabs-tab.ant-tabs-tab-active {
    background: white !important;
    border: 1px solid #e9eaeb !important;
    border-bottom: none !important;
  }
`;

interface Project {
  PROJECT: string;
  THUMBNAIL: string | null;
}

interface ProjectTabsProps {
  projects: Project[];
  loading: boolean;
  handleCreateProject: (project: string) => void;
}

interface ProjectMetrics {
  DR: number;
  KEYWORDS: number;
  TRAFFIC: number;
  RD: number;
}

const MetricsFormattedNumber = (num: number) => {
  if (!num && num !== 0) return "";
  const absNum = Math.abs(num);
  const sign = num < 0 ? "-" : "";

  if (absNum >= 1000000) {
    return sign + (absNum / 1000000).toFixed(1).replace(/\.?0+$/, "") + "M";
  }
  if (absNum >= 1000) {
    return sign + (absNum / 1000).toFixed(1).replace(/\.?0+$/, "") + "K";
  }
  return sign + absNum.toFixed(1).replace(/\.?0+$/, "");
};

const TabLabel = React.memo(({ project }: { project: Project }) => (
  <div className="py-[5px] px-3 flex items-center gap-[4px] bg-[#F5F8FA] rounded-[30px] max-w-[140px] max-h-[34px]">
    <Favicon
      target={project.PROJECT}
      className="bg-[#F5F8FA] h-[16px] w-[16px]"
    />

    <div className="text-[#2B456B] text-[12px] leading-6 font-medium whitespace-nowrap text-ellipsis overflow-hidden">
      {project.PROJECT}
    </div>
  </div>
));

const TabContent = ({ activeKey }: { activeKey: string | undefined }) => {
  const t = useTranslations("Dashboard_v2");

  const [metrics, setMetrics] = useState<ProjectMetrics | null>(null);
  const [oldMetrics, setOldMetrics] = useState<ProjectMetrics | null>(null);
  const [trafficHistory, setTrafficHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingTraffic, setLoadingTraffic] = useState<boolean>(false);

  const fetchMetrics = useCallback(async () => {
    if (!activeKey) return;
    try {
      setLoading(true);
      setMetrics(null);
      setOldMetrics(null);
      const res = await Axios.get(
        "/api/v2/dashboard/get-dashboard-project-metrics",
        {
          params: {
            project: activeKey,
          },
        }
      );
      setMetrics(res.data.metrics);
      setOldMetrics(res.data.oldMetrics);
    } catch (error) {
      console.error("Error fetching metrics:", error);
    } finally {
      setLoading(false);
    }
  }, [activeKey]);

  const fetchTrafficHistory = useCallback(async () => {
    if (!activeKey) return;
    try {
      setLoadingTraffic(true);
      setTrafficHistory([]);
      const res = await Axios.get(
        "/api/v2/dashboard/get-dashboard-project-traffic-history",
        {
          params: {
            project: activeKey,
          },
        }
      );
      setTrafficHistory(res.data?.trafficHistory || []);
    } catch (error) {
      console.error("Error fetching traffic history:", error);
    } finally {
      setLoadingTraffic(false);
    }
  }, [activeKey]);

  useEffect(() => {
    if (activeKey && activeKey !== "loading" && activeKey !== "create") {
      fetchMetrics();
      fetchTrafficHistory();
    }
  }, [activeKey, fetchMetrics, fetchTrafficHistory]);

  if (loading) {
    return (
      <div className="p-0 border border-t-0 border-[#E9EAEB] rounded-b-lg -mt-4 min-h-[534.15px]">
        <div className="px-4 pt-4">
          <div className="h-[400px] flex flex-col gap-[20px] items-center justify-center">
            <Spin />
          </div>
        </div>
      </div>
    );
  }

  if (!!metrics && !loading) {
    return (
      <div className="p-0 border border-t-0 border-[#E9EAEB] rounded-b-lg -mt-4">
        <div className="px-4 pt-4">
          <div className="text-[16px] font-medium pb-1.5">
            <div className="flex gap-1">
              <div>{t("SEO_INSIGHTS")}</div>
              <div>
                <Tooltip title={t("SEO_INSIGHTS_TOOLTIP")}>
                  <DashboardInfoIcon />
                </Tooltip>
              </div>
            </div>
          </div>
          <hr />
          <div className="grid grid-cols-3 mt-4">
            <div className="border-r">
              <div className="pr-2.5 flex flex-col gap-2 relative">
                <div className="flex gap-1">
                  <div className="leading-normal">Domain Rating (DR)</div>
                  <div>
                    <Tooltip
                      title={
                        <div>
                          <div>
                            <span className="font-medium">{t("INFO")}:</span>
                          </div>
                          <div>{t("DR_TOOLTIP_INFO")}</div>
                          <div className="mt-2">
                            <span className="font-medium">
                              {t("EXPERT_TIP")}:
                            </span>
                          </div>
                          <div>{t("DR_TOOLTIP_EXPERT_TIP")}</div>
                        </div>
                      }
                    >
                      <DashboardInfoIcon />
                    </Tooltip>
                  </div>
                </div>

                <div className="flex gap-2 -mt-1">
                  <div className="text-[32px] leading-normal font-medium text-[#0080FF]">
                    {metrics?.DR}
                  </div>
                  <div className="flex flex-col justify-end text-sm font-medium relative">
                    <Show IF={!!oldMetrics?.DR}>
                      <span
                        className={clsx("leading-[17px] absolute top-1", {
                          "text-[#067647]": metrics?.DR! - oldMetrics?.DR! > 0,
                          "text-[#F08700]": metrics?.DR! - oldMetrics?.DR! < 0,
                          hidden: metrics?.DR! - oldMetrics?.DR! === 0,
                        })}
                      >
                        {metrics?.DR! - oldMetrics?.DR! > 0 ? "+" : ""}
                        {MetricsFormattedNumber(metrics?.DR! - oldMetrics?.DR!)}
                      </span>
                    </Show>

                    <span className="text-[#2B456B]  leading-[17px] absolute top-5">
                      /100
                    </span>
                  </div>
                </div>
                {/* DR Chart */}
                <div className="">
                  <SemiCircleProgressBar
                    progress={metrics?.DR ? Math.round(metrics.DR) : 0}
                    size={176}
                    strokeWidth={16}
                    startColor="#0080FF1A"
                    endColor="#0080FF"
                    strokeColor="#E9EAEB"
                  />
                </div>
              </div>
            </div>

            <div className="border-r">
              <div className="px-2.5 flex flex-col gap-2 relative">
                <div className="flex gap-1">
                  <div className="leading-normal">{t("ORGANIC_TRAFFIC")}</div>
                  <div>
                    <Tooltip
                      title={
                        <div>
                          <div>
                            <span className="font-medium">{t("INFO")}:</span>
                          </div>
                          <div>{t("ORGANIC_TRAFFIC_TOOLTIP_INFO")}</div>
                        </div>
                      }
                    >
                      <DashboardInfoIcon />
                    </Tooltip>
                  </div>
                </div>

                <div className="flex gap-2 -mt-1">
                  <div className="text-[32px] leading-normal font-medium text-[#0080FF]">
                    {MetricsFormattedNumber(metrics.TRAFFIC)}
                  </div>
                  <div className="flex items-end pb-[14px] text-sm font-medium ">
                    <Show IF={!!oldMetrics?.TRAFFIC}>
                      <span
                        className={clsx("leading-[8px]", {
                          "text-[#067647]":
                            oldMetrics?.TRAFFIC! - metrics?.TRAFFIC < 0,
                          "text-[#F08700]":
                            oldMetrics?.TRAFFIC! - metrics?.TRAFFIC > 0,
                          hidden: oldMetrics?.TRAFFIC! - metrics?.TRAFFIC === 0,
                        })}
                      >
                        {metrics?.TRAFFIC! - oldMetrics?.TRAFFIC! > 0
                          ? "+"
                          : ""}
                        {MetricsFormattedNumber(
                          metrics?.TRAFFIC! - oldMetrics?.TRAFFIC!
                        )}
                      </span>
                    </Show>
                  </div>
                </div>
                {/* Traffic Chart */}
                <div className="">
                  <Show IF={loadingTraffic}>
                    <div className="h-[100px] flex flex-col gap-[20px] items-center justify-center">
                      <Spin />
                    </div>
                  </Show>
                  <Show IF={!loadingTraffic}>
                    <div className="h-[100px]">
                      <DashboardTrafficChart
                        data={trafficHistory}
                        height={100}
                      />
                    </div>
                  </Show>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-[16px]">
              <div className="pl-2.5 flex flex-col gap-2">
                <div className="flex gap-1">
                  <div className="leading-normal">Keywords</div>
                  <div>
                    <Tooltip
                      title={
                        <div>
                          <div>
                            <span className="font-medium">{t("INFO")}:</span>
                          </div>
                          <div>{t("KEYWORDS_TOOLTIP_INFO")}</div>
                          <div className="mt-2">
                            <span className="font-medium">
                              {t("EXPERT_TIP")}:
                            </span>
                          </div>
                          <div>{t("KEYWORDS_TOOLTIP_EXPERT_TIP")}</div>
                        </div>
                      }
                    >
                      <DashboardInfoIcon />
                    </Tooltip>
                  </div>
                </div>

                <div className="flex gap-2 -mt-1">
                  <div className="text-[32px] leading-normal font-medium text-[#0080FF]">
                    {MetricsFormattedNumber(metrics.KEYWORDS)}
                  </div>
                  <div className="flex items-end pb-[16px] text-sm font-medium ">
                    <Show IF={!!oldMetrics?.KEYWORDS}>
                      <span
                        className={clsx("leading-[6px]", {
                          "text-[#067647]":
                            oldMetrics?.KEYWORDS! - metrics?.KEYWORDS < 0,
                          "text-[#F08700]":
                            oldMetrics?.KEYWORDS! - metrics?.KEYWORDS > 0,
                          hidden:
                            oldMetrics?.KEYWORDS! - metrics?.KEYWORDS === 0,
                        })}
                      >
                        {metrics?.KEYWORDS! - oldMetrics?.KEYWORDS! > 0
                          ? "+"
                          : ""}
                        {MetricsFormattedNumber(
                          metrics?.KEYWORDS! - oldMetrics?.KEYWORDS!
                        )}
                      </span>
                    </Show>
                  </div>
                </div>
                <hr />
              </div>

              <div className="pl-2.5 flex flex-col gap-2">
                <div className="flex gap-1">
                  <div>{t("REFERRING_DOMAINS")}</div>
                  <div>
                    <Tooltip
                      title={
                        <div>
                          <div>
                            <span className="font-medium">{t("INFO")}:</span>
                          </div>
                          <div>{t("REFERRING_DOMAINS_TOOLTIP_INFO")}</div>
                          <div className="mt-2">
                            <span className="font-medium">
                              {t("EXPERT_TIP")}:
                            </span>
                          </div>
                          <div>{t("REFERRING_DOMAINS_TOOLTIP_EXPERT_TIP")}</div>
                        </div>
                      }
                    >
                      <DashboardInfoIcon />
                    </Tooltip>
                  </div>
                </div>

                <div className="flex gap-2 -mt-1">
                  <div className="text-[32px] leading-normal font-semibold text-[#0080FF]">
                    {MetricsFormattedNumber(metrics.RD)}
                  </div>
                  <div className="flex items-end pb-[16px] text-sm font-medium ">
                    <Show IF={!!oldMetrics?.RD}>
                      <span
                        className={clsx("leading-[6px]", {
                          "text-[#067647]": metrics?.RD! - oldMetrics?.RD! > 0,
                          "text-[#F08700]": metrics?.RD! - oldMetrics?.RD! < 0,
                          hidden: metrics?.RD! - oldMetrics?.RD! === 0,
                        })}
                      >
                        {metrics?.RD! - oldMetrics?.RD! > 0 ? "+" : ""}
                        {MetricsFormattedNumber(metrics?.RD! - oldMetrics?.RD!)}
                      </span>
                    </Show>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="px-4 pt-4">
          <div className="text-[16px] font-medium pb-1.5">
            <div className="flex gap-1">
              <div className="leading-normal">{t("AI_CITATIONS")}</div>
              <div>
                <Tooltip
                  title={
                    <div>
                      <div>
                        <span className="font-medium">{t("INFO")}:</span>
                      </div>
                      <div>{t("AI_CITATIONS_TOOLTIP_INFO")}</div>
                      <div className="mt-2">
                        <span className="font-medium">{t("EXPERT_TIP")}:</span>
                      </div>
                      <div>{t("AI_CITATIONS_TOOLTIP_EXPERT_TIP")}</div>
                    </div>
                  }
                >
                  <DashboardInfoIcon />
                </Tooltip>
              </div>
            </div>
          </div>
          <hr />
          {/* <div className="grid grid-cols-3 mt-4">
            <div className="border-r">
              <div className="pr-2.5 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-sm ">
                  <DashboardOverviewIcon />
                  <span className="leading-normal">Overview</span>
                </div>

                <div className="-mt-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[32px] leading-normal font-medium text-[#0080FF]">
                      57
                    </span>
                    <span className="text-sm leading-[13px] font-medium text-[#F08700]">
                      -33
                    </span>
                  </div>

                  <div className="text-sm pb-2.5 space-x-1 leading-[120%] mb-1">
                    <span className="text-[#0080FF] font-medium">33</span>
                    <span className="text-[#ABABAB]">pages</span>
                    <span className="text-[#F08700] font-medium">-23</span>
                  </div>
                  <hr />
                </div>
              </div>
            </div>

            <div className="border-r">
              <div className="px-2.5 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-sm ">
                  <DashboardChatGptIcon />
                  <span className="leading-normal">ChatGPT</span>
                </div>

                <div className="-mt-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[32px] leading-normal font-medium text-[#0080FF]">
                      95
                    </span>
                    <span className="text-sm leading-[13px] font-medium text-[#067647]">
                      +8
                    </span>
                  </div>

                  <div className="text-sm pb-2.5 space-x-1 leading-[120%] mb-1">
                    <span className="text-[#0080FF] font-medium">33</span>
                    <span className="text-[#ABABAB]">pages</span>
                    <span className="text-[#067647] font-medium">+12</span>
                  </div>
                  <hr />
                </div>
              </div>
            </div>

            <div className="">
              <div className="px-2.5 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-sm ">
                  <DashboardPerplexityIcon />
                  <span className="leading-normal">Perplexity</span>
                </div>

                <div className="-mt-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[32px] leading-normal font-medium text-[#0080FF]">
                      95
                    </span>
                    <span className="text-sm leading-[13px] font-medium text-[#067647]">
                      +8
                    </span>
                  </div>

                  <div className="text-sm pb-2.5 space-x-1 leading-[120%] mb-1">
                    <span className="text-[#0080FF] font-medium">33</span>
                    <span className="text-[#ABABAB]">pages</span>
                    <span className="text-[#067647] font-medium">+12</span>
                  </div>
                  <hr />
                </div>
              </div>
            </div>

            <div className="border-r">
              <div className="pt-2.5 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-sm ">
                  <DashboardGeminiIcon />
                  <span className="leading-normal">Gemini</span>
                </div>

                <div className="-mt-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[32px] leading-normal font-medium text-[#0080FF]">
                      0
                    </span>
                    <span className="text-sm leading-[13px] font-medium text-[#067647]">
                      +8
                    </span>
                  </div>

                  <div className="text-sm pb-2.5 space-x-1 leading-[120%]">
                    <span className="text-[#0080FF] font-medium">33</span>
                    <span className="text-[#ABABAB]">pages</span>
                    <span className="text-[#067647] font-medium">+12</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-r">
              <div className="pt-2.5 px-2.5 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-sm ">
                  <DashboardCopilotIcon />
                  <span className="leading-normal">Copilot</span>
                </div>

                <div className="-mt-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[32px] leading-normal font-medium text-[#0080FF]">
                      26
                    </span>
                    <span className="text-sm leading-[13px] font-medium text-[#067647]">
                      +8
                    </span>
                  </div>

                  <div className="text-sm pb-2.5 space-x-1 leading-[120%]">
                    <span className="text-[#0080FF] font-medium">33</span>
                    <span className="text-[#ABABAB]">pages</span>
                    <span className="text-[#067647] font-medium">+12</span>
                  </div>
                </div>
              </div>
            </div>
          </div> */}
          <div
            style={{ backgroundImage: "url(/assets/png/ai_citation_blur.png)" }}
            className="min-h-[242px] bg-no-repeat bg-center bg-contain rounded-[20px] flex justify-between items-center"
          >
            <div className="flex-1 text-center text-xl font-semibold text-content">
              {t("AI_CITATIONS_COMING_SOON")}
            </div>
          </div>
        </div>
      </div>
    );
  }
};

const TabContentLoading = React.memo(() => {
  const t = useTranslations("Dashboard_v2");
  return (
    <div className="p-0 border border-t-0 border-[#E9EAEB] rounded-b-lg -mt-4 min-h-[534.15px]">
      <div className="px-4 pt-4">
        <div className="text-[16px] font-medium pb-1.5">
          <div className="flex gap-1">
            <div>{t("SEO_INSIGHTS_AND_AI_CITATIONS")}</div>
            <DashboardInfoIcon />
          </div>
        </div>
        <hr />
        <div className="h-[400px] flex flex-col gap-[20px] items-center justify-center">
          <Spin />
        </div>
      </div>
    </div>
  );
});

const CreateProjectLabel = React.memo(() => (
  <div className="py-[5px] px-3 flex gap-1 bg-[#F5F8FA] rounded-[30px] max-w-min max-h-[34px] items-center cursor-pointer">
    <PlusCircleIcon />
    <div className="text-[#2B456B] text-[12px] leading-6 font-medium whitespace-nowrap">
      Project
    </div>
  </div>
));

const CreateProjectTabContent = ({
  onCreateProject,
  projects,
}: {
  onCreateProject: (project: string) => void;
  projects: Project[];
}) => {
  const [inputProject, setInputProject] = useState<string>("");
  const t = useTranslations("Dashboard_v2");
  return (
    <div className="p-0 border border-t-0 border-[#E9EAEB] flex rounded-b-lg -mt-4 min-h-[534.15px]">
      <div className="px-4 pt-4 flex-1 overflow-hidden">
        <div className="text-[16px] font-medium pb-1.5">
          <div className="flex gap-1">
            <div>{t("SEO_INSIGHTS_AND_AI_CITATIONS")}</div>
            <DashboardInfoIcon />
          </div>
        </div>
        <hr />

        <div
          className="h-[470px] mt-2 flex flex-col gap-[20px] pb-[30px] items-center justify-center bg-no-repeat bg-center bg-contain rounded-[20px]"
          style={{
            backgroundImage:
              "linear-gradient(#F5F8FACC, #F5F8FACC), url(/assets/png/seo_data_3.png)",
          }}
        >
          <div className="text-center text-[#2B456B] text-[24px] font-medium leading-[120%]">
            <Show IF={projects.length > 0}>
              <div className="max-w-[300px]">
                {t("ADD_PROJECT_TO_VIEW_STATISTICS")}
              </div>
            </Show>
            <Show IF={projects.length === 0}>
              <div className="max-w-[300px]">
                {t("ADD_FIRST_PROJECT_TO_VIEW_STATISTICS")}
              </div>
            </Show>
          </div>
          <Input
            placeholder={t("YOUR_WEBSITE_URL")}
            value={inputProject}
            onChange={(e) => {
              setInputProject(e.target.value);
            }}
            suffix={
              <Button
                onClick={() => onCreateProject(inputProject)}
                type="link"
                className="!p-0"
              >
                <PlusCircleIcon className="!text-[#3E4FEA] w-4 h-4" />
              </Button>
            }
            className="h-[42px] !w-[360px] !rounded-[1000px] !border-[1.5px] !border-[#3E4FEA] placeholder:!text-[#ABABAB] placeholder:!leading-[20px]"
          />
        </div>
      </div>
    </div>
  );
};

const ProjectTabs = ({
  projects,
  loading,
  handleCreateProject,
}: ProjectTabsProps) => {
  const [activeKey, setActiveKey] = useState<string | undefined>("loading");

  const onChange = useCallback((newActiveKey: string) => {
    setActiveKey(newActiveKey);
  }, []);

  useEffect(() => {
    if (loading) {
      setActiveKey("loading");
    } else if (!loading && projects.length > 0) {
      setActiveKey(projects[0].PROJECT);
    } else if (!loading && projects.length === 0) {
      setActiveKey("create");
    }
  }, [projects, loading]);

  const items = useMemo(() => {
    const mapped = projects.map((project) => ({
      label: <TabLabel project={project} />,
      children: <TabContent activeKey={activeKey} />,
      key: project.PROJECT,
    }));

    mapped.push({
      label: <CreateProjectLabel />,
      children: (
        <CreateProjectTabContent
          onCreateProject={(project) => handleCreateProject(project)}
          projects={projects}
        />
      ),
      key: "create",
    });

    return mapped;
  }, [projects, activeKey, loading]);

  return (
    <StyledTab
      type="card"
      onChange={onChange}
      activeKey={loading ? `loading` : activeKey}
      items={
        loading
          ? [
              {
                label: <CreateProjectLabel />,
                children: <TabContentLoading />,
                key: `loading`,
              },
            ]
          : items
      }
    />
  );
};

export default ProjectTabs;

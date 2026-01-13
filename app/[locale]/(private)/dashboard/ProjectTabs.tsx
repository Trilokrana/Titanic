"use client";
import SemiCircleProgressBar from "@/components/Customized/SemiCircleProgressBar";
import { PlusCircleIcon } from "@/components/Icons";
import { Input, message, Tabs } from "antd";
import dynamic from "next/dynamic";
import React, { useState, useEffect, useMemo } from "react";
import styled from "styled-components";
import {
  DashboardChatGptIcon,
  DashboardCopilotIcon,
  DashboardGeminiIcon,
  DashboardInfoIcon,
  DashboardOverviewIcon,
  DashboardPerplexityIcon,
} from "./icons";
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

const projects = [
  {
    domain: "ahoi-schiff.de",
    id: 1,
  },
  {
    domain: "beispielprojekt.de",
    id: 2,
  },
  {
    domain: "meinprojekt.com",
    id: 3,
  },
];

const TabContent = () => {
  return (
    <div className="p-0 border border-t-0 border-[#E9EAEB] rounded-b-lg -mt-4">
      <div className="px-4 pt-4">
        <div className="text-[16px] font-medium pb-1.5">
          <div className="relative">
            <span>SEO Insights</span>
            <DashboardInfoIcon className="absolute left-[96px] top-0 w-4" />
          </div>
        </div>
        <hr />
        <div className="grid grid-cols-3 mt-4">
          <div className="border-r">
            <div className="pr-2.5 flex flex-col gap-2 relative">
              <div className="relative">
                <span className="leading-normal">Domain Rating (DR)</span>
                <DashboardInfoIcon className="absolute left-[132px] top-0 w-4" />
              </div>

              <div className="flex gap-2 -mt-1">
                <div className="text-[32px] leading-normal font-medium text-[#0080FF]">
                  77
                </div>
                <div className="flex flex-col justify-center text-sm font-medium">
                  <span className=" text-[#067647] leading-[17px]">+3</span>
                  <span className="text-[#2B456B]  leading-[17px]">/100</span>
                </div>
              </div>
              {/* DR Chart */}
              <div className="">
                <SemiCircleProgressBar
                  progress={77}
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
              <div className="relative">
                <span className="leading-normal">Organic traffic</span>
                <DashboardInfoIcon className="absolute left-[100px] top-0" />
              </div>

              <div className="flex gap-2 -mt-1">
                <div className="text-[32px] leading-normal font-medium text-[#0080FF]">
                  429.9K
                </div>
                <div className="flex items-end pb-[14px] text-sm font-medium ">
                  <span className=" text-[#067647] leading-[8px]">+31.8K</span>
                </div>
              </div>
              {/* Traffic Chart */}
              <div className="">
                <DashboardTrafficChart
                  data={[
                    {
                      ID: "13f6bef7-af90-4190-b658-f2fc66b63cd1",
                      CREATED_AT: "2025-10-13T19:04:40.038206+00:00",
                      DOMAIN: "ad-hoc-news.de",
                      TRAFFIC: 20571,
                      DATE: "2025-08-01T00:00:00+00:00",
                    },
                    {
                      ID: "0124f9fe-80bf-4f23-bc1d-a8411a7a0fb2",
                      CREATED_AT: "2025-10-13T16:10:49.828814+00:00",
                      DOMAIN: "ad-hoc-news.de",
                      TRAFFIC: 36670,
                      DATE: "2025-07-01T00:00:00+00:00",
                    },
                    {
                      ID: "53615264-29ad-4278-ab51-4f47b0f142ad",
                      CREATED_AT: "2025-10-13T16:10:49.828814+00:00",
                      DOMAIN: "ad-hoc-news.de",
                      TRAFFIC: 35774,
                      DATE: "2025-06-01T00:00:00+00:00",
                    },
                    {
                      ID: "d73a5142-faf1-4814-9804-11c3034fdb56",
                      CREATED_AT: "2025-10-13T16:10:49.828814+00:00",
                      DOMAIN: "ad-hoc-news.de",
                      TRAFFIC: 43915,
                      DATE: "2025-05-01T00:00:00+00:00",
                    },
                    {
                      ID: "c31fbd81-c15a-431d-9c57-7b4071eca861",
                      CREATED_AT: "2025-10-13T16:10:49.828814+00:00",
                      DOMAIN: "ad-hoc-news.de",
                      TRAFFIC: 57704,
                      DATE: "2025-04-01T00:00:00+00:00",
                    },
                    {
                      ID: "5d4d0150-03ec-4021-800c-4e8e2871239b",
                      CREATED_AT: "2025-04-13T10:08:17.142926+00:00",
                      DOMAIN: "ad-hoc-news.de",
                      TRAFFIC: 51768,
                      DATE: "2025-03-01T00:00:00+00:00",
                    },
                    {
                      ID: "edaf55b9-f764-4dd1-8a70-c8b97e2ff6dd",
                      CREATED_AT: "2025-04-13T10:08:17.142926+00:00",
                      DOMAIN: "ad-hoc-news.de",
                      TRAFFIC: 37239,
                      DATE: "2025-02-01T00:00:00+00:00",
                    },
                    {
                      ID: "ec1c8dba-7849-4e04-9680-d82ddcde4baa",
                      CREATED_AT: "2025-04-13T10:08:17.142926+00:00",
                      DOMAIN: "ad-hoc-news.de",
                      TRAFFIC: 53590,
                      DATE: "2025-01-01T00:00:00+00:00",
                    },
                  ]}
                  darkMode={false}
                  height={100}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-[16px]">
            <div className="pl-2.5 flex flex-col gap-2">
              <div className="relative">
                <span className="leading-normal">Keywords</span>
                <DashboardInfoIcon className="absolute left-[66px] top-0 w-4" />
              </div>

              <div className="flex gap-2 -mt-1">
                <div className="text-[32px] leading-normal font-medium text-[#0080FF]">
                  273
                </div>
                <div className="flex items-end pb-[16px] text-sm font-medium ">
                  <span className=" text-[#067647] leading-[6px]">+97</span>
                </div>
              </div>
              <hr />
            </div>

            <div className="pl-2.5 flex flex-col gap-2">
              <div className="relative">
                <span>Referring Domains</span>
                <DashboardInfoIcon className="absolute left-[124px] top-0 w-4" />
              </div>

              <div className="flex gap-2 -mt-1">
                <div className="text-[32px] leading-normal font-semibold text-[#0080FF]">
                  273
                </div>
                <div className="flex items-end pb-[16px] text-sm font-medium ">
                  <span className=" text-[#067647] leading-[6px]">+97</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="px-4 pt-4">
        <div className="text-[16px] font-medium pb-1.5">
          <div className="relative">
            <span className="leading-normal">AI citations</span>
            <DashboardInfoIcon className="absolute left-[90px] top-0 w-4" />
          </div>
        </div>
        <hr />
        <div className="grid grid-cols-3 mt-4">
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
        </div>
      </div>
    </div>
  );
};

const ProjectTabs = () => {
  const items = useMemo(() => {
    const mapped = projects.map((project, index) => ({
      label: (
        <div className="py-[5px] px-3 flex gap-[3px] bg-[#F5F8FA] rounded-[30px] max-w-min max-h-[34px]">
          <div className="text-[#2B456B] text-[12px] leading-6 font-medium whitespace-nowrap">
            {project.domain}
          </div>
        </div>
      ),
      children: <TabContent />,
      key: `${index + 1}`,
    }));

    mapped.push({
      label: (
        <div
          onClick={(e) => {
            // e.preventDefault();
            // alert("OK");
          }}
          className="py-[5px] px-3 flex gap-1 bg-[#F5F8FA] rounded-[30px] max-w-min max-h-[34px] items-center cursor-pointer"
        >
          <PlusCircleIcon />
          <div className="text-[#2B456B] text-[12px] leading-6 font-medium whitespace-nowrap">
            Project
          </div>
        </div>
      ),
      children: (
        <div className="p-0 border border-t-0 border-[#E9EAEB] rounded-b-lg -mt-4 min-h-[526.15px]">
          <div className="px-4 pt-4">
            <div className="text-[16px] font-medium pb-1.5">
              <div className="relative">
                <span>SEO Insights & AI citations</span>
                <DashboardInfoIcon className="absolute left-[200px] top-0 w-4" />
              </div>
            </div>
            <hr />
            <div className="h-[400px] flex flex-col gap-[20px] items-center justify-center">
              <div className="text-center text-[#2B456B] text-[24px] font-medium leading-[120%]">
                Add your first project <br />
                to view your Statistics
              </div>
              <Input
                placeholder="Your Website URL"
                className="h-[42px] !w-[360px] !rounded-[1000px] !border-[1.5px] !border-[#3E4FEA] placeholder:!text-[#ABABAB] placeholder:!leading-[20px]"
              />
            </div>
          </div>
        </div>
      ),
      key: "4",
    });

    return mapped;
  }, [projects]);

  const [activeKey, setActiveKey] = useState<string | undefined>(items[0]?.key);

  const onChange = (newActiveKey: string) => {
    // if (newActiveKey !== "4") {
    //   setActiveKey(newActiveKey);
    // }
    setActiveKey(newActiveKey);
  };
  return (
    <StyledTab
      type="card"
      onChange={onChange}
      activeKey={activeKey}
      items={items}
    />
  );
};

export default ProjectTabs;

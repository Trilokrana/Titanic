"use client";
import {
  InfoCircleIcon,
  InfoCircleIcon2,
  InfoCircleIcon3,
  PlusCircleIcon,
} from "@/components/Icons";
import { message, Tabs } from "antd";
import React, { useState, useEffect, useMemo } from "react";
import styled from "styled-components";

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
      <div className="px-4 py-2">
        <div className="text-[16px] font-medium pb-1.5">
          <div className="relative">
            <span>SEO Insights</span>
            <InfoCircleIcon3 className="absolute left-[96px] -top-0.5 w-4" />
          </div>
        </div>
        <hr />
        <div className="grid grid-cols-3 mt-4">
          <div className="border-r">
            <div className="pr-2.5 flex flex-col gap-2">
              <div className="relative">
                <span>Domain Rating (DR)</span>
                <InfoCircleIcon3 className="absolute left-[132px] -top-0.5 w-4" />
              </div>

              <div className="flex items-center gap-2">
                <div className="text-[32px] leading-normal font-semibold text-[#0080FF]">
                  77
                </div>
                <div className="flex flex-col text-sm font-medium">
                  <span className=" text-[#067647] leading-[17px]">+3</span>
                  <span className="text-[#2B456B]  leading-[17px]">/100</span>
                </div>
              </div>
              {/* DR Chart */}
              <div className=""></div>
            </div>
          </div>

          <div className="border-r">
            <div className="px-2.5 flex flex-col gap-2">
              <div className="relative">
                <span>Organic traffic</span>
                <InfoCircleIcon3 className="absolute left-[100px] -top-0.5 w-4" />
              </div>

              <div className="flex gap-2">
                <div className="text-[32px] leading-normal font-semibold text-[#0080FF]">
                  429.9K
                </div>
                <div className="flex items-end pb-[14px] text-sm font-medium ">
                  <span className=" text-[#067647] leading-[8px]">+31.8K</span>
                </div>
              </div>
              {/* Traffic Chart */}
              <div className=""></div>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="pl-2.5 flex flex-col gap-2">
              <div className="relative">
                <span>Keywords</span>
                <InfoCircleIcon3 className="absolute left-[66px] -top-0.5 w-4" />
              </div>

              <div className="flex gap-2">
                <div className="text-[32px] leading-normal font-semibold text-[#0080FF]">
                  273
                </div>
                <div className="flex items-end pb-[16px] text-sm font-medium ">
                  <span className=" text-[#067647] leading-[6px]">+97</span>
                </div>
              </div>
            </div>
            <div className="pl-2.5">
              <hr />
            </div>
            <div className="pl-2.5 flex flex-col gap-2">
              <div className="relative">
                <span>Referring Domains</span>
                <InfoCircleIcon3 className="absolute left-[124px] -top-0.5 w-4" />
              </div>

              <div className="flex gap-2">
                <div className="text-[32px] leading-normal font-semibold text-[#0080FF]">
                  273
                </div>
                <div className="flex items-end pb-[16px] text-sm font-medium ">
                  <span className=" text-[#067647] leading-[6px]">+97</span>
                </div>
              </div>
              {/* DR Chart */}
              <div className=""></div>
            </div>
          </div>
        </div>
      </div>
      <div className="px-4 py-2">
        <div className="text-[16px] font-medium pb-1.5">
          <div className="relative">
            <span className="leading-normal">AI citations</span>
            <InfoCircleIcon3 className="absolute left-[90px] -top-0.5 w-4" />
          </div>
        </div>
        <hr />
        <div className="grid grid-cols-3 mt-4">
          <div className="border-r">
            <div className="pr-2.5 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-sm ">
                <span className="text-[#0080FF]">✦</span>
                <span>Overview</span>
              </div>

              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-[32px] leading-normal font-medium text-[#0080FF]">
                    57
                  </span>
                  <span className="text-sm leading-[13px] font-medium text-[#F08700]">
                    -33
                  </span>
                </div>

                <div className="text-sm pb-2.5 space-x-1 leading-[120%]">
                  <span className="text-[#0080FF] font-medium">33</span>
                  <span className="text-[#ABABAB]">pages</span>
                  <span className="text-[#F08700] font-medium">-23</span>
                </div>
              </div>
              <hr />
            </div>
          </div>

          <div className="border-r">
            <div className="px-2.5 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-sm ">
                <span className="text-[#0080FF]">✦</span>
                <span>ChatGPT</span>
              </div>

              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-[32px] leading-normal font-medium text-[#0080FF]">
                    95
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
              <hr />
            </div>
          </div>

          <div className="">
            <div className="px-2.5 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-sm ">
                <span className="text-[#0080FF]">✦</span>
                <span>Perplexity</span>
              </div>

              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-[32px] leading-normal font-medium text-[#0080FF]">
                    95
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
              <hr />
            </div>
          </div>

          <div className="border-r">
            <div className="pt-2.5 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-sm ">
                <span className="text-[#0080FF]">✦</span>
                <span>Gemini</span>
              </div>

              <div>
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
                <span className="text-[#0080FF]">✦</span>
                <span>Copilot</span>
              </div>

              <div>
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
            e.preventDefault();
            alert("OK");
          }}
          className="py-[5px] px-3 flex gap-1 bg-[#F5F8FA] rounded-[30px] max-w-min max-h-[34px] items-center cursor-pointer"
        >
          <PlusCircleIcon />
          <div className="text-[#2B456B] text-[12px] leading-6 font-medium whitespace-nowrap">
            Project
          </div>
        </div>
      ),
      children: <></>,
      key: "4",
    });

    return mapped;
  }, [projects]);

  const [activeKey, setActiveKey] = useState<string | undefined>(items[0]?.key);

  // Keep active key in sync when items change (e.g. during HMR/code edits)
  //   useEffect(() => {
  //     if (items[0] && items[0].key !== activeKey) setActiveKey(items[0].key);
  //   }, [items, activeKey]);

  const onChange = (newActiveKey: string) => {
    if (newActiveKey !== "4") {
      setActiveKey(newActiveKey);
    }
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

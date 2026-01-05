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
    <div className="p-5">
      <div className="p-6">
        <div className="text-[16px] font-medium pb-1.5">
          <div className="relative">
            <span>AI citations</span>
            <InfoCircleIcon3 className="absolute left-[90px] -top-0.5 w-4" />
          </div>
        </div>
        <hr />
        <div className="grid grid-cols-3 mt-4">
          <div className="border-r">
            <div className="pr-2.5">
              <div className="flex items-center gap-2  text-sm mb-4">
                <span className="text-[#0080FF]">✦</span>
                <span>Overview</span>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-semibold text-[#0080FF]">
                  57
                </span>
                <span className="text-xl text-[#F08700]">-33</span>
              </div>

              <div className="mt-3 text-sm pb-2.5 space-x-1">
                <span className="text-[#0080FF]">33</span>
                <span className="text-[#ABABAB]">pages</span>
                <span className="text-[#F08700]">-23</span>
              </div>
              <hr />
            </div>
          </div>

          <div className="border-r">
            <div className="px-2.5">
              <div className=" text-sm mb-4">ChatGPT</div>

              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-semibold text-[#0080FF]">
                  95
                </span>
                <span className="text-xl text-green-400">+8</span>
              </div>

              <div className="mt-3 text-sm  pb-2.5">
                <span className="text-[#0080FF]">33 pages</span>
                <span className="text-green-400 ml-2">+12</span>
              </div>

              <hr />
            </div>
          </div>

          <div className="">
            <div className="px-2.5">
              <div className=" text-sm mb-4">Perplexity</div>

              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-semibold text-[#0080FF]">
                  73
                </span>
              </div>

              <div className="mt-3 text-sm  pb-2.5">
                <span className="text-[#0080FF]">58 pages</span>
                <span className="text-[#F08700] ml-2">-3</span>
              </div>

              <hr />
            </div>
          </div>

          <div className="border-r">
            <div className="pt-2.5">
              <div className="flex items-center gap-2  text-sm mb-4">
                <span className="text-pink-400">✦</span>
                <span>Gemini</span>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-semibold text-[#0080FF]">0</span>
              </div>

              <div className="mt-3 text-sm ">
                <span className="text-[#0080FF]">33 pages</span>
                <span className="text-green-400 ml-2">+20</span>
              </div>
            </div>
          </div>

          <div className="border-r">
            <div className="pt-2.5 px-2.5">
              <div className="flex items-center gap-2  text-sm mb-4">
                <span className="bg-gradient-to-r from-purple-400 to-blue-400 rounded-full w-3 h-3"></span>
                <span>Copilot</span>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-semibold text-[#0080FF]">
                  26
                </span>
              </div>

              <div className="mt-3 text-sm ">
                <span className="text-[#0080FF]">33 pages</span>
                <span className="text-[#F08700] ml-2">-19</span>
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

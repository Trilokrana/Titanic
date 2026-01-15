"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  PlayCircleFilled,
  RightOutlined,
  CaretDownOutlined,
} from "@ant-design/icons";
import { Dropdown } from "antd";
import Button from "@/components/Customized/Button";
import { ArrowUpRightSvg } from "./icons";

const sectionTitleStyle: React.CSSProperties = {
  fontWeight: 500,
  fontSize: "24px",
  lineHeight: "100%",
  color: "#2B456B",
};

const LEARNING_LIST = [
  {
    id: 1,
    image: "/assets/png/dashboard-learning1.png",
    duration: "20 min",
    title: "So haben wir AkkuShop auf Platz 1 bei Google gebracht",
    platform: "YouTube",
    avatar: "/assets/png/avatar1.png",
  },
  {
    id: 2,
    image: "/assets/png/dashboard-learning2.png",
    duration: "20 min",
    title: "So haben wir AkkuShop auf Platz 1 bei Google gebracht",
    platform: "YouTube",
    avatar: "/assets/png/avatar1.png",
  },
];

const NEWS_LIST = [
  {
    id: 1,
    title: "TIER II Linkbuilding: An underrated secret weapon!",
    description:
      "In the dynamic world of search engine optimisation (SEO), backlinks...",
    author: "Matthias Lastowiecki",
    time: "2 mins ago",
    linkLabel: "Blog",
    avatar: "/assets/png/avatar1.png",
    image: "/assets/png/dashboard-news1.png",
  },
  {
    id: 2,
    title: "Bounce Rate",
    description:
      "Stell dir vor, jemand betritt deine Website, und ist sofort wieder weg. Das beschreibt die Bounce Rate...",
    author: "Simon Friedrich",
    time: "2 mins ago",
    linkLabel: "Glossary",
    avatar: "/assets/png/avatar2.png",
  },
];

const QUICK_ACTIONS = [
  {
    id: 1,
    title: "Funktion Anfordern",
    subtitle: "Dive into the editor and",
    icon: "/assets/png/dashboard-Shnellzugriff1.png",
  },
  {
    id: 2,
    title: "Abrechnung",
    subtitle: "Dive into the editor and",
    icon: "/assets/png/dashboard-Shnellzugriff2.png",
  },
  {
    id: 3,
    title: "Benachrichtigungen",
    subtitle: "Dive into the editor and",
    icon: "/assets/png/dashboard-Shnellzugriff3.png",
  },
  {
    id: 4,
    title: "Become a Publisher",
    subtitle: "Dive into the editor and",
    icon: "/assets/png/dashboard-Shnellzugriff4.png",
  },
  {
    id: 5,
    title: "Support",
    subtitle: "Dive into the editor and",
    icon: "/assets/png/dashboard-Shnellzugriff5.png",
  },
];

function ShowAllDropdown() {
  const [open, setOpen] = useState(false);

  const items = [
    { key: "latest", label: <span className="text-[#2B456B]">Latest</span> },
    { key: "popular", label: <span className="text-[#2B456B]">Popular</span> },
    {
      key: "trending",
      label: <span className="text-[#2B456B]">Trending</span>,
    },
  ];

  return (
    <Dropdown
      menu={{ items }}
      trigger={["click"]}
      placement="bottomRight"
      open={open}
      onOpenChange={setOpen}
    >
      <Button
        type="default"
        className="!rounded-full !bg-[#F5F8FA] !px-3 !py-[5px] !h-auto !text-[16px] !leading-6 !font-medium !text-[#2B456B] flex items-center gap-2"
      >
        <CaretDownOutlined /> Show all
      </Button>
    </Dropdown>
  );
}

// Fixed card sizing
const CARD_CLASS =
  "w-[438.666px] h-[669px] " +
  "rounded-[20px] bg-white opacity-100 " +
  "px-[24px] py-[32px] " +
  "shadow-[0px_8px_24px_rgba(16,24,40,0.08)] " +
  "flex flex-col overflow-hidden";

export default function DashboardLearningNews() {
  return (
    <div className="mt-12 grid grid-cols-3 gap-4 items-start">
      {/* LEARNING */}
      <div className={CARD_CLASS}>
        <div className="flex items-center justify-between">
          <div style={sectionTitleStyle}>Learning</div>
          <ShowAllDropdown />
        </div>

        <div className="mt-4">
          <div className="space-y-6">
            {LEARNING_LIST.map((item) => (
              <div key={item.id} className="w-[390px]">
                {/* Thumbnail */}
                <div className="relative w-[390px] h-[198px] overflow-hidden rounded-[18px] cursor-pointer">
                  <Image
                    src={item.image}
                    alt="Learning"
                    fill
                    className="object-cover"
                  />

                  {/* Play overlay */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <button
                      className="flex items-center justify-center rounded-full backdrop-blur-[1px] transition hover:scale-105"
                      style={{
                        width: "56px",
                        height: "56px",
                        background: "#FFFFFF80",
                        boxShadow: "0px 0.5px 0.5px 0px #FFFFFF33 inset",
                      }}
                    >
                      <PlayCircleFilled
                        style={{ color: "#FFFFFF", fontSize: "56px" }}
                      />
                    </button>
                  </div>

                  {/* Duration pill */}
                  <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-[#FFFFFFCC] backdrop-blur-[2px] px-3 py-[5px] text-[12px] leading-5 font-medium text-[#2B456B]">
                    <Image
                      src="/assets/png/dashboard-youtube-play.png"
                      alt="Play"
                      width={14}
                      height={14}
                    />
                    {item.duration}
                  </div>
                </div>

                {/* Content area  */}
                <div className="mt-2 w-[390px] h-[64px] flex flex-col gap-2">
                  {/* Title row */}
                  <div className="flex items-start gap-2">
                    <div className="relative h-9 w-9 shrink-0">
                      <Image
                        src={item.avatar}
                        alt="Author"
                        fill
                        className="rounded-full object-cover"
                      />
                    </div>

                    <div
                      className="text-[#2B456B]"
                      style={{
                        fontWeight: 500,
                        fontSize: "16px",
                        lineHeight: "20px",
                        letterSpacing: "0%",
                      }}
                    >
                      {item.title}
                    </div>
                  </div>

                  {/* Meta row */}
                  <div className="pl-[44px] w-[346px] h-[20px] flex items-center gap-1 text-[14px] leading-5 text-[#2B456B]">
                    <span>Watch Linkbroker on</span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#3E4FEA] cursor-pointer">
                      {item.platform}
                      <ArrowUpRightSvg />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* NEWS */}
      <div className={CARD_CLASS}>
        <div className="flex items-center justify-between">
          <div style={sectionTitleStyle}>News</div>
          <ShowAllDropdown />
        </div>

        <div className="mt-4 relative pl-12">
          {/* Timeline line */}
          <div className="absolute left-[18px] top-0 h-full w-[2px] bg-[#EAECF0]" />

          <div className="space-y-2">
            {NEWS_LIST.map((item) => (
              <div key={item.id} className="relative flex gap-4">
                {/* Avatar marker */}
                <div className="absolute -left-12 top-0 h-9 w-9 shrink-0">
                  <Image
                    src={item.avatar}
                    alt={item.author}
                    fill
                    className="rounded-full object-cover"
                  />
                </div>

                <div className="overflow-hidden">
                  {item.image && (
                    <button className="mb-4 w-full overflow-hidden rounded-[16px] cursor-pointer">
                      <Image
                        src={item.image}
                        alt={item.title}
                        width={600}
                        height={300}
                        className="w-full object-cover"
                      />
                    </button>
                  )}

                  <div className="text-[16px] leading-6 font-medium text-[#2B456B] break-words cursor-pointer">
                    {item.title}
                  </div>

                  <div className="mt-2 text-[14px] leading-6 text-[#2B456B] break-words cursor-pointer">
                    {item.description}
                  </div>

                  <div className="mt-2 cursor-pointer flex items-center gap-1">
                    <span
                      className="text-[#2B456B]"
                      style={{
                        fontWeight: 400,
                        fontSize: "14px",
                        lineHeight: "20px",
                        letterSpacing: "0%",
                      }}
                    >
                      {item.author}
                    </span>

                    <span
                      className="text-[#2B456B]"
                      style={{
                        fontWeight: 400,
                        fontSize: "14px",
                        lineHeight: "18px",
                        letterSpacing: "0%",
                      }}
                    >
                      {item.time}
                    </span>
                  </div>
                  <div className="mt-0 flex items-center gap-1 text-[14px] leading-6 font-medium cursor-pointer">
                    <span className="text-[#2B456B]">Read more in </span>
                    <span className="flex items-center gap-1 text-[#3E4FEA]">
                      {item.linkLabel}
                      <ArrowUpRightSvg />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SCHNELLZUGRIFF */}
      <div className={CARD_CLASS}>
        <div className="flex items-center justify-between">
          <div style={sectionTitleStyle}>Schnellzugriff</div>
          <ShowAllDropdown />
        </div>

        <div className="mt-6">
          <div className="divide-y divide-[#EAECF0]">
            {QUICK_ACTIONS.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between h-[104px] rounded-[12px] transition hover:bg-[#FAFBFC] cursor-pointer mt-2"
              >
                <div className="flex items-center gap-4">
                  <div className="relative h-10 w-10 shrink-0 rounded-full bg-[#F5F8FA] p-2">
                    <Image
                      src={item.icon}
                      alt={item.title}
                      fill
                      className="object-contain"
                    />
                  </div>

                  <div>
                    <div className="text-[16px] leading-6 font-medium text-[#2B456B]">
                      {item.title}
                    </div>
                    <div className="text-[14px] leading-6 text-[#2B456B]">
                      {item.subtitle}
                    </div>
                  </div>
                </div>

                <div className="flex h-[24px] w-[24px] items-center justify-center rounded-full bg-[#F5F8FA]">
                  <RightOutlined
                    className="text-[#667085]"
                    style={{
                      fontSize: "14px",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

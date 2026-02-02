"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  PlayCircleFilled,
  RightOutlined,
  CaretDownOutlined,
} from "@ant-design/icons";
import { Select, Spin } from "antd";
import Button from "@/components/Customized/Button";
import { ArrowUpRightSvg } from "./icons";
import Axios from "@/utils/axios";
import { Link } from "@/i18n/routing";
import { useShared } from "@/context/SharedContext";
import Show from "@/components/Others/Show";
import styled from "styled-components";
import { useTranslations } from "next-intl";

const StyledSelect = styled(Select)`
  &.ant-select {
    height: 42px;

    .ant-select-selector {
      height: 42px !important;
      width: 108px !important;
      border-radius: 100px !important;
      padding: 0 12px !important;
      border: 1px solid #e4e7ec !important;
      background: #f5f8fa !important;
      display: flex;
      align-items: center;
      box-shadow: 0px 1px 2px 0px rgba(16, 24, 40, 0.05) !important;

      &:hover {
        border-color: #d0d5dd !important;
      }
    }

    &.ant-select-focused .ant-select-selector {
      border-color: #3e4fea !important;
    }

    .ant-select-selection-item {
      display: flex;
      align-items: center;
      font-weight: 500;
      font-size: 14px;
      line-height: 20px;
      color: #344054;
    }

    .ant-select-arrow {
      color: #667085;
      font-size: 12px;
    }
  }
`;

interface INews {
  id: string;
  type: string;
  title: string;
  description: string;
  url: string;
  thumbnail: string;
  author_name: string;
  author_avatar: string;
  published_at: string;
}

interface IVideo {
  videoId: string;
  title: string;
  description: string;
  publishedAt: string;
  thumbnail: string;
}

export default function DashboardLearningNews() {
  const t = useTranslations("Dashboard_v2");
  const { setBecomePublisherModelOpen, setFeatureRequestModelOpen } =
    useShared();

  const [news, setNews] = useState<INews[]>([]);
  const [loadingNews, setLoadingNews] = useState(false);
  const [newsType, setNewsType] = useState("all");

  const [videos, setVideos] = useState<IVideo[]>([]);
  const [loadingVideos, setLoadingVideos] = useState(false);

  const QUICK_ACTIONS = [
    {
      id: 1,
      title: t("REQUEST_FEATURE"),
      subtitle: t("REQUEST_FEATURE_DESC"),
      icon: "/assets/png/dashboard-Shnellzugriff1.png",
      onClick: () => setFeatureRequestModelOpen(true),
    },
    {
      id: 2,
      title: t("BILLING"),
      subtitle: t("BILLING_DESC"),
      icon: "/assets/png/dashboard-Shnellzugriff2.png",
      href: "/billing",
    },
    {
      id: 3,
      title: t("NOTIFICATIONS"),
      subtitle: t("NOTIFICATIONS_DESC"),
      icon: "/assets/png/dashboard-Shnellzugriff3.png",
      href: "/notifications",
    },
    {
      id: 4,
      title: t("BECOME_A_PUBLISHER"),
      subtitle: t("BECOME_A_PUBLISHER_DESC"),
      icon: "/assets/png/dashboard-Shnellzugriff4.png",
      onClick: () => setBecomePublisherModelOpen(true),
    },
    {
      id: 5,
      title: t("SUPPORT"),
      subtitle: t("SUPPORT_DESC"),
      icon: "/assets/png/dashboard-Shnellzugriff5.png",
      href: "/support",
    },
  ];

  const fetchYoutubeData = async () => {
    try {
      setLoadingVideos(true);
      const res = await Axios.get("/api/v2/dashboard/get-youtube-videos");
      setVideos(res.data.videos);
    } catch (error) {
      console.error("Error fetching YouTube data:", error);
    } finally {
      setLoadingVideos(false);
    }
  };

  const fetchNews = async (type = "all") => {
    try {
      setLoadingNews(true);
      const res = await Axios.get("/api/v2/dashboard/get-dashboard-news", {
        params: { type },
      });
      setNews(res.data.news);
      console.log("Fetched news data:", res.data.news);
    } catch (error) {
      console.error("Error fetching news data:", error);
    } finally {
      setLoadingNews(false);
    }
  };

  // Determine which items to display and which thumbnail to show
  const { displayedNews, thumbnailItemId } = (() => {
    const hasThumbnailInFirstTwo = news
      .slice(0, 2)
      .some((item) => item.thumbnail);
    const itemsToDisplay = hasThumbnailInFirstTwo ? news.slice(0, 2) : news;

    // Find the first item with a thumbnail in the first two items
    const firstThumbnailItem = news.slice(0, 2).find((item) => item.thumbnail);

    return {
      displayedNews: itemsToDisplay,
      thumbnailItemId: firstThumbnailItem?.id || null,
    };
  })();

  useEffect(() => {
    fetchYoutubeData();
  }, []);

  useEffect(() => {
    fetchNews(newsType);
  }, [newsType]);

  return (
    <div className="grid grid-cols-3 !gap-x-[34px] items-start">
      {/* LEARNING */}
      <div className="h-[669px] rounded-[20px] bg-white opacity-100 px-[24px] py-[32px] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="font-medium text-[24px] leading-[100%] text-[#2B456B]">
            Learning
          </div>
        </div>

        <div className="mt-4">
          <Show IF={loadingVideos}>
            <div className="flex items-center justify-center h-full">
              <Spin />
            </div>
          </Show>
          <Show IF={!loadingVideos && videos.length > 0}>
            <div className="space-y-6">
              {videos.slice(0, 2).map((item) => (
                <div key={item.videoId} className="w-full">
                  {/* YouTube Video */}
                  <div className="relative w-full h-[198px] overflow-hidden rounded-[18px]">
                    <iframe
                      src={`https://www.youtube.com/embed/${item.videoId}`}
                      title={item.title}
                      className="w-full h-full rounded-[18px]"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>

                  {/* Content area  */}
                  <div className="mt-2 w-full h-[64px] flex flex-col gap-2">
                    {/* Title row */}
                    <div className="flex items-start gap-2">
                      <div className="relative h-9 w-9 shrink-0">
                        <Image
                          src={`/assets/png/channel_profile.png`}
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
                      <Link
                        href={`https://www.youtube.com/@Linkbroker-SEO/videos`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span className="inline-flex items-center gap-1 font-medium text-[#3E4FEA] cursor-pointer">
                          Youtube
                          <ArrowUpRightSvg />
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Show>
        </div>
      </div>

      {/* NEWS */}
      <div className="h-[669px] rounded-[20px] bg-white opacity-100 px-[24px] py-[32px] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="font-medium text-[24px] leading-[100%] text-[#2B456B]">
            News
          </div>
          <StyledSelect
            value={newsType}
            // @ts-ignore
            onChange={(value: string) => setNewsType(value)}
            options={[
              { value: "all", label: "Show all" },
              { value: "blog", label: "Blog" },
              { value: "news", label: "News" },
            ]}
            suffixIcon={null}
            optionRender={(option) => <span>{option.label}</span>}
            labelRender={({ label }) => (
              <div className="flex items-center gap-2 w-full justify-center">
                <CaretDownOutlined />
                <span>{label}</span>
              </div>
            )}
            popupMatchSelectWidth={130}
          />
        </div>

        <Show IF={loadingNews}>
          <div className="mt-4 flex items-center justify-center h-full">
            <Spin />
          </div>
        </Show>

        <Show IF={!loadingNews && news.length > 0}>
          <div className="mt-4 relative pl-12">
            {/* Timeline line */}
            <div className="absolute left-[18px] top-0 h-full w-[2px] bg-[#EAECF0]" />

            <div className="space-y-2">
              {displayedNews.map((item) => (
                <div key={item.id} className="relative flex gap-4">
                  {/* Avatar marker */}
                  <div className="absolute -left-12 top-0 h-9 w-9 shrink-0">
                    <Image
                      src={item.author_avatar}
                      alt={item.author_name}
                      fill
                      className="rounded-full object-cover"
                    />
                  </div>

                  <div className="overflow-hidden">
                    {item.thumbnail && item.id === thumbnailItemId && (
                      <button className="mb-4 w-full overflow-hidden rounded-[16px] cursor-pointer">
                        <Image
                          src={item.thumbnail}
                          alt={item.title}
                          width={600}
                          height={300}
                          className="w-full object-cover aspect-video"
                        />
                      </button>
                    )}

                    <div className="text-[16px] leading-6 font-medium text-[#2B456B] break-words cursor-pointer">
                      {item.title}
                    </div>

                    <div className="mt-2 text-[14px] leading-6 text-[#2B456B] cursor-pointer line-clamp-3">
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
                        {item.author_name}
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
                        {item.published_at}
                      </span>
                    </div>
                    <div className="mt-0 flex items-center gap-1 text-[14px] leading-6 font-medium cursor-pointer">
                      <span className="text-[#2B456B] whitespace-nowrap">
                        Read more in{" "}
                      </span>
                      <span className="flex items-center gap-1 text-[#3E4FEA] min-w-0">
                        <Link
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="leading-6 block whitespace-nowrap overflow-hidden text-ellipsis"
                        >
                          {item.url}
                        </Link>
                        <ArrowUpRightSvg />
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Show>
      </div>

      {/* QUICK ACCESS */}
      <div className="h-[669px] rounded-[20px] bg-white opacity-100 px-[24px] py-[32px] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="font-medium text-[24px] leading-[100%] text-[#2B456B]">
            Quick Access
          </div>
        </div>

        <div className="mt-6">
          <div className="divide-y divide-[#EAECF0]">
            {QUICK_ACTIONS.map((item) => {
              const content = (
                <>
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
                </>
              );

              const className =
                "flex items-center justify-between h-[104px] transition cursor-pointer mt-2";

              if ("href" in item && item.href) {
                return (
                  <Link key={item.id} href={item.href} className={className}>
                    {content}
                  </Link>
                );
              }

              return (
                <div
                  key={item.id}
                  className={className}
                  onClick={"onClick" in item ? item.onClick : undefined}
                >
                  {content}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

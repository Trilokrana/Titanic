"use client";
import { Spin, Tooltip } from "antd";
import { useLocale, useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import {
  AhrefIcon2,
  BoxIcon2,
  CheckVerifiedIcon,
  DocIcon,
  InfoCircleIcon3,
  LanguageIcon,
  LinkIcon2,
  MozIcon2,
  PercentageIcon,
  R_DIcon,
  SistrixIcon2,
  TimerIcon,
} from "../Icons";
import { formatNumber } from "@/utils/functions";
import { ITrafficData } from "@/types/product";
import Axios from "@/utils/axios";
import dynamic from "next/dynamic";
import Show from "../Others/Show";

const TrafficChart = dynamic(() => import("@/components/Chart/TrafficChart"), {
  ssr: false,
});

export default function LinkfinderTableExpandedRowAdminNew({
  data: { record, expanded, section, darkMode = true },
}: {
  data: {
    record: any;
    expanded: boolean;
    section: string;
    darkMode: boolean;
  };
}) {
  const t = useTranslations("global");
  const lang = useLocale();

  const [open, setOpen] = useState(false);

  const [trafficData, setTrafficData] = useState<ITrafficData[]>([]);
  const [trafficLoading, setTrafficLoading] = useState(true);

  const fetchTrafficData = async () => {
    let resp = await Axios.post("/api/admin/get-traffic-history", {
      domain: record?.DOMAIN,
      pid: record?.ID,
      price: record?.PRICE,
    });

    if (!!resp?.data) {
      setTrafficData(resp.data);
    }

    setTrafficLoading(false);
  };

  useEffect(() => {
    if (open && trafficLoading) {
      fetchTrafficData();
    }
  }, [open, trafficLoading]);

  useEffect(() => {
    setOpen(expanded);
  }, [expanded]);

  return (
    <div className="grid grid-cols-3 gap-[22px] pt-[24px] border-t border-[#E5E7EB] dark:border-[#FFFFFF1A] text-content w-full">
      <div className="rounded-[4px] border border-[#E5E7EB] dark:border-[#FFFFFF1A]  flex flex-col justify-between items-center">
        <div className="p-[24px] w-full">
          <div className="text-14 text-content font-semibold">
            {t("Organic Traffic")}
          </div>
          <div className="mt-[8px] text-[24px] text-[#0080FF] font-semibold">
            {record.TRAFFIC !== null
              ? formatNumber(record.TRAFFIC, lang)
              : " -"}
          </div>
        </div>
        {!trafficLoading ? (
          <TrafficChart data={trafficData} darkMode={darkMode} />
        ) : (
          <div className="h-[150px]">
            <Spin />
          </div>
        )}
      </div>

      <div className="pt-[24px] pb-[8px] px-[30px] rounded-[4px] border border-[#E5E7EB] dark:border-[#FFFFFF1A] ">
        <div className="text-14 font-semibold mb-[12px]">{t("Metrics")}</div>

        <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#FFFFFF1A] ">
          <div className="flex items-center gap-[12px]">
            <AhrefIcon2 />
            <div className="text-14 font-medium">Domain Rating (DR)</div>
          </div>
          <div className="text-14 font-bold">
            {record.DR !== null ? record.DR : " -"}
          </div>
        </div>

        <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#FFFFFF1A] ">
          <div className="flex items-center gap-[12px]">
            <AhrefIcon2 />
            <div className="text-14 font-medium"> Referring Domains (RD)</div>
          </div>
          <div className="text-14 font-bold">
            {record.RD !== null ? formatNumber(record.RD, lang) : " -"}
          </div>
        </div>

        <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#FFFFFF1A] ">
          <div className="flex items-center gap-[12px]">
            <AhrefIcon2 />
            <div className="text-14 font-medium">Linked Domains (LD)</div>
          </div>
          <div className="text-14 font-bold">
            {record.LD !== null ? formatNumber(record.LD, lang) : " -"}
          </div>
        </div>

        <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#FFFFFF1A] ">
          <div className="flex items-center gap-[12px]">
            <R_DIcon />
            <div className="text-14 font-medium">
              Referring/Linked Domains (R/L)
            </div>
          </div>
          <div className="text-14 font-bold">
            {record.RL_RATIO !== null
              ? formatNumber(record.RL_RATIO, lang)
              : " -"}
          </div>
        </div>

        <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#FFFFFF1A] ">
          <div className="flex items-center gap-[12px]">
            <MozIcon2 />
            <div className="text-14 font-medium">Domain Authority (DA)</div>
          </div>
          <div className="text-14 font-bold">
            {record.DA !== null ? record.DA : " -"}
          </div>
        </div>

        <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#FFFFFF1A] ">
          <div className="flex items-center gap-[12px]">
            <MozIcon2 />
            <div className="text-14 font-medium"> Spam Score (SPS)</div>
          </div>
          <div className="text-14 font-bold">
            {record.SS !== null ? record.SS : " -"}
          </div>
        </div>

        <div className="h-[48px] px-[4px] flex items-center justify-between">
          <div className="flex items-center gap-[12px]">
            <SistrixIcon2 />
            <div className="text-14 font-medium">
              {t("Visibility index")} (SI)
            </div>
          </div>
          <div className="text-14 font-bold">
            {record.SI !== null ? formatNumber(record.SI, lang) : " -"}
          </div>
        </div>
      </div>

      <div className="pt-[24px] pb-[8px] px-[30px] rounded-[4px] border border-[#E5E7EB] dark:border-[#FFFFFF1A] ">
        <div className="text-14 font-semibold mb-[12px]">
          {t("Information")}
        </div>

        <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#FFFFFF1A] ">
          <div className="flex items-center gap-[12px]">
            <TimerIcon />
            <div className="text-14 font-medium">{t("Delivery Time")}</div>
          </div>
          <div className="text-14 font-bold">
            {record.AVERAGE_DELIVERY_DAYS
              ? t("approx days", {
                  days:
                    record.AVERAGE_DELIVERY_DAYS > 3 && !!record.IS_PRIME
                      ? 3
                      : record.AVERAGE_DELIVERY_DAYS,
                })
              : !!record.IS_PRIME
                ? t("approx days", { days: 3 })
                : t("approx days", { days: 5 })}
          </div>
        </div>

        <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#FFFFFF1A] ">
          <div className="flex items-center gap-[12px]">
            <LinkIcon2 />
            <div className="text-14 font-medium">{t("Link Type")}</div>
          </div>
          <div className="text-14 font-bold text-[#369F17]">
            {section.startsWith("PR_") ? "nofollow" : "dofollow"}
          </div>
        </div>

        <Show IF={!section.startsWith("PR_")}>
          <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#FFFFFF1A] ">
            <div className="flex items-center gap-[12px]">
              <LanguageIcon className="stroke-[#757E8D]" />
              <div className="text-14 font-medium">{t("Language")}</div>
            </div>
            <div className="text-14 font-bold">{record.LANGUAGE}</div>
          </div>
        </Show>

        <Show IF={section.startsWith("PR_") && !!record?.PR_TAGLINE_1}>
          <div className="py-[12px] px-[4px] gap-2 flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#FFFFFF1A] ">
            <div className="flex flex-col w-full">
              <div className="flex justify-between gap-[12px] w-full">
                <div className="flex gap-[12px] items-center max-h-min">
                  <BoxIcon2 />
                  <div className="text-14 font-medium">{t("Performance")}</div>
                </div>
                <div className="text-14 font-bold text-right flex-1">
                  <Show IF={record?.PR_TAGLINE_1 === "2000_Article_Views"}>
                    <div>
                      {formatNumber(2000, lang) +
                        " " +
                        t("Guaranteed Article Views")}
                    </div>
                  </Show>
                  <Show IF={record?.PR_TAGLINE_1 === "4000_Article_Views"}>
                    <div>
                      {formatNumber(4000, lang) +
                        " " +
                        t("Guaranteed Article Views")}
                    </div>
                  </Show>
                  <Show IF={record?.PR_TAGLINE_1 === "24_Hours_Homepage"}>
                    <div>{t("24 Hours on the Homepage")}</div>
                  </Show>
                  <Show
                    IF={
                      record?.PR_TAGLINE_1 ===
                      "500000_Impressions_Homepage_Relevant"
                    }
                  >
                    <div>
                      {formatNumber(500000, lang) +
                        " " +
                        t("Guaranteed Impressions")}
                      <br /> ({t("Homepage + Relevant Sections")})
                    </div>
                  </Show>

                  <div className="text-[11px] text-right font-normal">
                    <Show IF={record?.PR_TAGLINE_2 === "500000_Ad_Impressions"}>
                      <div className="whitespace-nowrap">
                        {t("Approx") +
                          " " +
                          formatNumber(500000, lang) +
                          " " +
                          t("Ad Impressions")}
                      </div>
                    </Show>
                    <Show
                      IF={record?.PR_TAGLINE_2 === "Then moved to subpages"}
                    >
                      <div className="whitespace-nowrap">
                        {t("Then moved to subpages")}
                      </div>
                    </Show>
                    <Show
                      IF={
                        record?.PR_TAGLINE_2 ===
                        "Social_Media_Newsletter_Integration"
                      }
                    >
                      <div className="whitespace-nowrap">
                        {t("Social Media Post + Newsletter Integration")}
                      </div>
                    </Show>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Show>

        <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#FFFFFF1A] ">
          <div className="flex items-center gap-[12px]">
            <CheckVerifiedIcon />
            <div className="text-14 font-medium">{t("Guarantee")}</div>
          </div>
          <div className="text-14 font-bold">1 {t("Year")}</div>
        </div>

        <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#FFFFFF1A] ">
          <div className="flex items-center gap-[12px]">
            <DocIcon />
            <div className="text-14 font-medium">Content</div>
          </div>
          <div className="text-14 font-bold">{t("included")}</div>
        </div>

        <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#FFFFFF1A] ">
          <div className="flex items-center gap-[12px]">
            <PercentageIcon />
            <div className="text-14 font-medium">{t("Acceptance Rate")}</div>
          </div>
          <div className="text-14 font-bold">
            {!!record.ACCEPTANCE_RATE ? `${record.ACCEPTANCE_RATE}%` : " -"}
          </div>
        </div>

        <div className="h-[48px] px-[4px] flex items-center justify-between">
          <div className="flex items-center gap-[12px]">
            <InfoCircleIcon3 />
            <div className="text-14 font-medium">{t("Product Info")}</div>
          </div>
          <Show IF={record.PRODUCT_NOTE_GERMAN && record.PRODUCT_NOTE_ENGLISH}>
            <Tooltip
              title={
                <div className="text-12 leading-18">
                  <ul className="list-disc list-inside">
                    {lang === "de"
                      ? record.PRODUCT_NOTE_GERMAN?.map((o: string) => (
                          <li>{o}</li>
                        ))
                      : record.PRODUCT_NOTE_ENGLISH?.map((o: string) => (
                          <li>{o}</li>
                        ))}
                  </ul>
                </div>
              }
              placement="bottomRight"
              color="#475467"
              styles={{
                body: {
                  padding: "8px 12px",
                  color: "#FFFFFF",
                },
              }}
            >
              <div className="text-14 font-bold cursor-pointer underline">
                {t("Read")}
              </div>
            </Tooltip>
          </Show>
          <Show
            IF={!record.PRODUCT_NOTE_GERMAN || !record.PRODUCT_NOTE_ENGLISH}
          >
            <div className="text-14 font-bold">-</div>
          </Show>
        </div>
      </div>
    </div>
  );
}

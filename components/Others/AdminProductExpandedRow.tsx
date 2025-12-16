"use client";

import React, { useEffect, useState } from "react";
import { Spin, Tag, Tooltip } from "antd";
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
import { cn } from "@/utils/cn";
import Show from "./Show";
import { useLocale, useTranslations } from "next-intl";
import { formatNumber } from "@/utils/functions";
import { ITrafficData } from "@/types/product";
import Axios from "@/utils/axios";
import dynamic from "next/dynamic";
import AdminSuggestedProductInfoModal from "../Modals/Portfolio/AdminSuggestedProductInfoModal";
import { Link } from "@/i18n/routing";

const TrafficChart = dynamic(() => import("@/components/Chart/TrafficChart"), {
  ssr: false,
});

type AdminProductExpandedRowProps = {
  record: any;
  section: string;
};

const AdminProductExpandedRow = ({
  record,
  section,
}: AdminProductExpandedRowProps) => {
  const t = useTranslations("global");
  const lang = useLocale();
  const [trafficData, setTrafficData] = useState<ITrafficData[]>([]);
  const [trafficLoading, setTrafficLoading] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestedProducts, setSuggestedProducts] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [productInfoModalOpen, setProductInfoModalOpen] = useState(false);

  const fetchTrafficData = React.useCallback(() => {
    setTrafficLoading(true);
    Axios.post("/api/admin/product-management/get-traffic-history", {
      domain: record?.DOMAIN,
      pid: record?.ID,
      price: record?.PRICE,
    })
      .then(({ data }) => setTrafficData(data))
      .catch((error: any) => console.error(error.message))
      .finally(() => setTrafficLoading(false));
  }, [record?.DOMAIN, record?.ID, record?.PRICE]);

  const fetchSuggestions = React.useCallback(() => {
    setSuggestionsLoading(true);
    Axios.post("/api/admin/product-management/suggestions", {
      product: record?.DOMAIN,
      section,
    })
      .then(({ data }) => setSuggestedProducts(data?.suggestions))
      .catch((error: any) => console.error(error.message))
      .finally(() => setSuggestionsLoading(false));
  }, [record?.DOMAIN, section]);

  useEffect(() => {
    if (!!selectedProduct) setProductInfoModalOpen(true);
  }, [selectedProduct]);

  useEffect(() => {
    fetchTrafficData();
    if (["ALL", "NOFOLLOW", "NEW", "EXPLICIT"].includes(section)) {
      fetchSuggestions();
    }
  }, [fetchTrafficData]);

  return (
    <>
      <div className="grid grid-cols-3 gap-[22px] py-[12px] text-[#475467]">
        <div className="rounded-[4px] bg-white border border-[#EAECF0] flex flex-col justify-between items-center">
          <div className="p-[24px] w-full">
            <div className="text-14 text-[#475467] font-semibold">
              Organic Traffic
            </div>
            <div className="mt-[8px] text-[24px] text-[#0080FF] font-semibold">
              {record.TRAFFIC !== null
                ? formatNumber(record.TRAFFIC, lang)
                : " -"}
            </div>
          </div>
          {!trafficLoading ? (
            <TrafficChart data={trafficData} />
          ) : (
            <div className="h-[150px]">
              <Spin />
            </div>
          )}
        </div>

        <div className="pt-[24px] bg-white  pb-[8px] px-[30px] rounded-[4px] border border-[#EAECF0]">
          <div className="text-14 font-semibold mb-[12px]">{t("Metrics")}</div>

          <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
            <div className="flex items-center gap-[12px]">
              <AhrefIcon2 />
              <div className="text-14 font-medium">Domain Rating (DR)</div>
            </div>
            <div className="text-14 font-bold">
              {record.DR !== null ? record.DR : " -"}
            </div>
          </div>

          <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
            <div className="flex items-center gap-[12px]">
              <AhrefIcon2 />
              <div className="text-14 font-medium"> Referring Domains (RD)</div>
            </div>
            <div className="text-14 font-bold">
              {record.RD !== null ? formatNumber(record.RD, lang) : " -"}
            </div>
          </div>

          <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
            <div className="flex items-center gap-[12px]">
              <AhrefIcon2 />
              <div className="text-14 font-medium">Linked Domains (LD)</div>
            </div>
            <div className="text-14 font-bold">
              {record.LD !== null ? formatNumber(record.LD, lang) : " -"}
            </div>
          </div>

          <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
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

          <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
            <div className="flex items-center gap-[12px]">
              <MozIcon2 />
              <div className="text-14 font-medium">Domain Authority (DA)</div>
            </div>
            <div className="text-14 font-bold">
              {record.DA !== null ? record.DA : " -"}
            </div>
          </div>

          <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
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

        <div className="pt-[24px] bg-white  pb-[8px] px-[30px] rounded-[4px] border border-[#EAECF0]">
          <div className="text-14 font-semibold mb-[12px]">Information</div>

          <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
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

          <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
            <div className="flex items-center gap-[12px]">
              <LinkIcon2 />
              <div className="text-14 font-medium">{t("Link Type")}</div>
            </div>
            <div
              className={cn("text-14 font-bold lowercase text-[#369F17]", {
                "!text-[#B54708]":
                  section.startsWith("PR_") ||
                  record.PRODUCT_LINK_TYPE == "NOFOLLOW",
              })}
            >
              {record.PRODUCT_LINK_TYPE?.length
                ? record.PRODUCT_LINK_TYPE
                : section.startsWith("PR_")
                  ? "nofollow"
                  : "dofollow"}
            </div>
          </div>

          <Show IF={!section.startsWith("PR_")}>
            <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
              <div className="flex items-center gap-[12px]">
                <LanguageIcon className="stroke-[#757E8D]" />
                <div className="text-14 font-medium">Language</div>
              </div>
              <div className="text-14 font-bold">{record.LANGUAGE}</div>
            </div>
          </Show>

          <Show IF={section.startsWith("PR_") && !!record?.PR_TAGLINE_1}>
            <div className="py-[12px] px-[4px] gap-2 flex items-center justify-between border-b border-[#EAECF0]">
              <div className="flex flex-col w-full">
                <div className="flex justify-between gap-[12px] w-full">
                  <div className="flex gap-[12px] items-center max-h-min">
                    <BoxIcon2 />
                    <div className="text-14 font-medium">
                      {t("Performance")}
                    </div>
                  </div>
                  <div className="text-14 font-bold text-right flex-1">
                    <Show IF={record?.PR_TAGLINE_1 === "2000_Article_Views"}>
                      <div>
                        {formatNumber(2000, lang) +
                          " " +
                          "Guaranteed Article Views"}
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
                      <Show
                        IF={record?.PR_TAGLINE_2 === "500000_Ad_Impressions"}
                      >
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

          <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
            <div className="flex items-center gap-[12px]">
              <CheckVerifiedIcon />
              <div className="text-14 font-medium">{t("Guarantee")}</div>
            </div>
            <div className="text-14 font-bold">1 {t("Year")}</div>
          </div>

          <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
            <div className="flex items-center gap-[12px]">
              <DocIcon />
              <div className="text-14 font-medium">Content</div>
            </div>
            <div className="text-14 font-bold">{t("included")}</div>
          </div>

          <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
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
            <Show
              IF={record.PRODUCT_NOTE_GERMAN && record.PRODUCT_NOTE_ENGLISH}
            >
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

        {/* Recommendation ------------------------------> */}
        <Show IF={["ALL", "NOFOLLOW", "NEW", "EXPLICIT"].includes(section)}>
          <>
            <Show IF={suggestionsLoading}>
              <div className="col-span-3 rounded-[4px] bg-white border border-[#EAECF0] px-[30px] py-[24px]">
                <div className="grid grid-cols-3 gap-[22px] py-[12px] text-[#475467]">
                  <>
                    {Array.from({ length: 3 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="rounded-[4px] py-[24px] px-[32px] border border-[#EAECF0] flex justify-between animate-pulse bg-[#EAECF0]"
                      >
                        <div className="space-y-1 w-2/3">
                          <div className="h-[20px] w-1/2 bg-[#ffffffd8] rounded mb-2" />
                          <div className="h-[20px] w-1/3 bg-[#ffffffd8] rounded mb-2" />
                          <div className="flex gap-2 items-center mt-2">
                            <div className="h-[16px] w-2/3 bg-[#ffffffd8] rounded" />
                          </div>
                        </div>
                        <div className="flex flex-col items-end justify-between w-1/3">
                          <div className="h-[38px] w-[38px] bg-[#ffffffd8] rounded mb-2" />
                          <div className="h-[24px] w-[80px] bg-[#ffffffd8] rounded" />
                        </div>
                      </div>
                    ))}
                  </>
                </div>
              </div>
            </Show>

            <Show IF={!suggestionsLoading && !!suggestedProducts?.length}>
              <div className="col-span-3 rounded-[4px] bg-white border border-[#EAECF0] px-[30px] py-[24px]">
                <div className="font-semibold columns-3 px-[30px] opacity-75">
                  {t("Frequently bought with similar domains:")}
                </div>
                <div className="grid grid-cols-3 gap-[22px] py-[12px] text-[#475467]">
                  {suggestedProducts?.map((item) => (
                    <div
                      key={item?.ID}
                      className="rounded-[4px] bg-white py-[24px] px-[32px] border border-[#EAECF0] flex justify-between"
                    >
                      <div className="space-y-1">
                        <div className="text-[15px] font-semibold leading-20 whitespace-nowrap text-[#475467]">
                          {item?.DOMAIN}
                        </div>
                        <div className="text-[#369F17] text-[15px] leading-20 font-bold">
                          {formatNumber(Math.round(item.FINAL_PRICE), lang)} €
                        </div>
                        <div className="flex gap-2 items-center !mt-2">
                          <div className="text-[13px] font-normal leading-20 opacity-75">
                            {item.NEW_CATEGORIES?.split(", ")
                              .join(",")
                              .split(",")
                              .map((c: string) => t(c))
                              .join(", ")}
                          </div>
                          <Show IF={!!item.NEW_TAGS?.length}>
                            <Tooltip
                              title={item.NEW_TAGS}
                              color="#475467"
                              styles={{
                                body: {
                                  padding: "8px 12px",
                                  color: "#FFFFFF",
                                },
                              }}
                            >
                              <Tag
                                color="blue"
                                className="!rounded-xl !h-[18px] flex items-center"
                              >
                                <span className="text-10 h-full">
                                  +{item.NEW_TAGS?.split(",").length}
                                </span>
                              </Tag>
                            </Tooltip>
                          </Show>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-end">
                          <button
                            onClick={() => setSelectedProduct(item)}
                            className="text-[13px] text-[#3D50EA] font-semibold flex items-center"
                          >
                            <span className="whitespace-nowrap leading-20">
                              More info
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Show>
          </>
        </Show>

        {/* Publisher Packages */}
        <Show IF={!!record?.PUBLISHER_PACKAGES?.length}>
          <div className="col-span-3 rounded-[4px] bg-white border border-[#EAECF0] px-[30px] py-[24px]">
            <div className="font-semibold px-[30px] opacity-75 mb-3">
              {t("Included in Publisher Packages:")}
            </div>
            <div className="flex flex-wrap gap-2">
              {record.PUBLISHER_PACKAGES.map((pkg: any) => (
                <Link
                  href={`/admin/publisher-packages/${pkg.ID}`}
                  target="_blank"
                  key={pkg.ID}
                >
                  <Tag
                    color="blue"
                    className="!rounded-xl !h-[24px] flex items-center px-3"
                  >
                    <span className="text-12">{pkg.PACKAGE_NAME}</span>
                  </Tag>
                </Link>
              ))}
            </div>
          </div>
        </Show>
      </div>
      <AdminSuggestedProductInfoModal
        product={selectedProduct}
        section={section}
        open={productInfoModalOpen}
        onCancel={() => {
          setProductInfoModalOpen(false);
          setSelectedProduct(null);
        }}
      />
    </>
  );
};

export default AdminProductExpandedRow;

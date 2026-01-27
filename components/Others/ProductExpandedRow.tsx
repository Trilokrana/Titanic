"use client";

import { useShared } from "@/context/SharedContext";
import { useMessage } from "@/hooks/useMessage";
import { CustomButton } from "@/styles/ProductTableStyles";
import { IProduct, ITrafficData } from "@/types/product";
import Axios from "@/utils/axios";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/functions";
import { Collapse, Spin, Tag, Tooltip } from "antd";
import { useLocale, useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import React, { useEffect, useState } from "react";
import styled from "styled-components";
import Button from "../Customized/Button";
import {
  AhrefIcon2,
  BoxIcon2,
  CartIcon,
  CheckVerifiedIcon,
  DocIcon,
  HeartAddedIcon,
  HeartAddIcon,
  InfoCircleIcon3,
  LanguageIcon,
  LinkIcon2,
  MozIcon2,
  PercentageIcon,
  R_DIcon,
  SelectIcon,
  SistrixIcon2,
  TimerIcon,
  XCircledIcon,
} from "../Icons";
import SuggestedProductInfoModal from "../Modals/Others/SuggestedProductInfoModal";
import FavoriteDropdown from "../Orders/FavoriteDropdown";
import OnClickLoading from "./OnClickLoading";
import Show from "./Show";

const TrafficChart = dynamic(() => import("@/components/Chart/TrafficChart"), {
  ssr: false,
});

const CustomDiv = styled.div`
  max-width: 100% !important;
`;

const StyledCollapse = styled(Collapse)`
  &&& .ant-collapse-content-box {
    background: white !important;
  }
`;

export default function ProductExpandedRow({
  data: { expanded, record, section, project },
}: {
  data: {
    index: number;
    indent: number;
    record: any;
    expanded: boolean;
    section: string;
    project: any;
  };
}) {
  const t = useTranslations("global");
  const lang = useLocale();
  const { customer, updateCart, cart, setCustomer } = useShared();
  const message = useMessage();

  const [open, setOpen] = useState(expanded);
  const [trafficData, setTrafficData] = useState<ITrafficData[]>([]);
  const [trafficLoading, setTrafficLoading] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestedProducts, setSuggestedProducts] = useState<IProduct[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<IProduct | null>(null);
  const [productInfoModalOpen, setProductInfoModalOpen] = useState(false);

  const isInCart = React.useCallback(
    (item: any) => {
      if (section.startsWith("PR_")) {
        return cart.ITEMS?.some((c) => c.PR_PRODUCT_ID === item.PR_ID);
      } else {
        return cart.ITEMS?.some((c) => c.PRODUCT === item.DOMAIN);
      }
    },
    [cart.ITEMS, section]
  );

  const handleToggleProjectFav = async (product: string) => {
    if (!!!product || !!!project) return;

    let isFavorite =
      customer?.PROJECT_FAVORITES?.find(
        (i) => i.PROJECT === project
      )?.PRODUCTS?.includes(product) ?? false;

    let dataToSend = {
      project,
      product,
    };

    let res;

    if (isFavorite) {
      res = await Axios.post("/api/v2/projects/unfavorite", dataToSend);
    } else {
      res = await Axios.post("/api/v2/projects/favorite", dataToSend);
    }

    if (!!res?.data?.error) {
      return message.error(`${t(res?.data?.error.message)}`);
    }

    if (Array.isArray(res.data?.data?.[0]?.PROJECT_FAVORITES)) {
      // @ts-ignore
      setCustomer({
        ...customer,
        PROJECT_FAVORITES: res.data?.data?.[0]?.PROJECT_FAVORITES,
      });
    }
  };

  const fetchTrafficData = React.useCallback(() => {
    if (!record?.DOMAIN) return;
    setTrafficLoading(true);
    Axios.post("/api/v2/backlinks/get-traffic-history", {
      domain: record?.DOMAIN,
      pid: record?.ID,
      price: record?.PRICE,
    })
      .then(({ data }) => setTrafficData(data))
      .catch((error: any) => console.error(error.message))
      .finally(() => setTrafficLoading(false));
  }, [record?.DOMAIN, record?.ID, record?.PRICE]);

  const fetchSuggestions = React.useCallback(() => {
    if (!record?.DOMAIN) return;
    setSuggestionsLoading(true);
    Axios.post("/api/v2/backlinks/suggestions", {
      product: record?.DOMAIN,
      section,
    })
      .then(({ data }) => setSuggestedProducts(data?.suggestions))
      .catch((error: any) => console.error(error.message))
      .finally(() => setSuggestionsLoading(false));
  }, [record?.DOMAIN, section]);

  useEffect(() => {
    setOpen(expanded);
  }, [expanded]);

  useEffect(() => {
    if (!!selectedProduct) setProductInfoModalOpen(true);
  }, [selectedProduct]);

  useEffect(() => {
    if (open) {
      fetchTrafficData();
      fetchSuggestions();
    }
    // Only run when open, record, or section changes
  }, [open, fetchTrafficData, fetchSuggestions]);

  return (
    <>
      <StyledCollapse
        ghost
        activeKey={open ? ["1"] : []}
        items={[
          {
            key: "1",
            label: null,
            children: (
              <>
                <CustomDiv className="grid grid-cols-3 gap-[22px] py-[12px] text-[#475467]">
                  <div className="rounded-[4px] bg-white border border-[#EAECF0] flex flex-col justify-between items-center">
                    <div className="p-[24px] w-full">
                      <div className="text-14 text-[#475467] font-semibold">
                        {t("Organic Traffic")}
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
                    <div className="text-14 font-semibold mb-[12px]">
                      {t("Metrics")}
                    </div>

                    <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
                      <div className="flex items-center gap-[12px]">
                        <AhrefIcon2 />
                        <div className="text-14 font-medium">
                          Domain Rating (DR)
                        </div>
                      </div>
                      <div className="text-14 font-bold">
                        {record.DR !== null ? record.DR : " -"}
                      </div>
                    </div>

                    <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
                      <div className="flex items-center gap-[12px]">
                        <AhrefIcon2 />
                        <div className="text-14 font-medium">
                          {" "}
                          Referring Domains (RD)
                        </div>
                      </div>
                      <div className="text-14 font-bold">
                        {record.RD !== null
                          ? formatNumber(record.RD, lang)
                          : " -"}
                      </div>
                    </div>

                    <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
                      <div className="flex items-center gap-[12px]">
                        <AhrefIcon2 />
                        <div className="text-14 font-medium">
                          Linked Domains (LD)
                        </div>
                      </div>
                      <div className="text-14 font-bold">
                        {record.LD !== null
                          ? formatNumber(record.LD, lang)
                          : " -"}
                      </div>
                    </div>

                    <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
                      <div className="flex items-center gap-[12px]">
                        <R_DIcon />
                        <div className="text-14 font-medium">
                          Referring/Linked Domains (R/D)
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
                        <div className="text-14 font-medium">
                          Domain Authority (DA)
                        </div>
                      </div>
                      <div className="text-14 font-bold">
                        {record.DA !== null ? record.DA : " -"}
                      </div>
                    </div>

                    <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
                      <div className="flex items-center gap-[12px]">
                        <MozIcon2 />
                        <div className="text-14 font-medium">
                          {" "}
                          Spam Score (SPS)
                        </div>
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
                        {record.SI !== null
                          ? formatNumber(record.SI, lang)
                          : " -"}
                      </div>
                    </div>
                  </div>

                  <div className="pt-[24px] bg-white  pb-[8px] px-[30px] rounded-[4px] border border-[#EAECF0]">
                    <div className="text-14 font-semibold mb-[12px]">
                      {t("Information")}
                    </div>

                    <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
                      <div className="flex items-center gap-[12px]">
                        <TimerIcon />
                        <div className="text-14 font-medium">
                          {t("Delivery Time")}
                        </div>
                      </div>
                      <div className="text-14 font-bold">
                        {record.AVERAGE_DELIVERY_DAYS
                          ? t("approx days", {
                              days:
                                record.AVERAGE_DELIVERY_DAYS > 3 &&
                                !!record.IS_PRIME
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
                        <div className="text-14 font-medium">
                          {t("Link Type")}
                        </div>
                      </div>
                      <div
                        className={cn(
                          "text-14 font-bold lowercase text-[#369F17]",
                          {
                            "!text-[#B54708]":
                              section.startsWith("PR_") ||
                              record.PRODUCT_LINK_TYPE == "NOFOLLOW",
                          }
                        )}
                      >
                        {section.startsWith("PR_")
                          ? "nofollow"
                          : (record.PRODUCT_LINK_TYPE?.toLowerCase() ??
                            "dofollow")}
                      </div>
                    </div>

                    <Show IF={!section.startsWith("PR_")}>
                      <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
                        <div className="flex items-center gap-[12px]">
                          <LanguageIcon className="stroke-[#757E8D]" />
                          <div className="text-14 font-medium">
                            {t("Language")}
                          </div>
                        </div>
                        <div className="text-14 font-bold">
                          {record.LANGUAGE}
                        </div>
                      </div>
                    </Show>

                    <Show
                      IF={section.startsWith("PR_") && !!record?.PR_TAGLINE_1}
                    >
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
                              <Show
                                IF={
                                  record?.PR_TAGLINE_1 === "2000_Article_Views"
                                }
                              >
                                <div>
                                  {formatNumber(2000, lang) +
                                    " " +
                                    t("Guaranteed Article Views")}
                                </div>
                              </Show>
                              <Show
                                IF={
                                  record?.PR_TAGLINE_1 === "4000_Article_Views"
                                }
                              >
                                <div>
                                  {formatNumber(4000, lang) +
                                    " " +
                                    t("Guaranteed Article Views")}
                                </div>
                              </Show>
                              <Show
                                IF={
                                  record?.PR_TAGLINE_1 === "24_Hours_Homepage"
                                }
                              >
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
                                  IF={
                                    record?.PR_TAGLINE_2 ===
                                    "500000_Ad_Impressions"
                                  }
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
                                  IF={
                                    record?.PR_TAGLINE_2 ===
                                    "Then moved to subpages"
                                  }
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
                                    {t(
                                      "Social Media Post + Newsletter Integration"
                                    )}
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
                        <div className="text-14 font-medium">
                          {t("Guarantee")}
                        </div>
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
                        <div className="text-14 font-medium">
                          {t("Acceptance Rate")}
                        </div>
                      </div>
                      <div className="text-14 font-bold">
                        {!!record.ACCEPTANCE_RATE
                          ? `${record.ACCEPTANCE_RATE}%`
                          : " -"}
                      </div>
                    </div>

                    <div className="h-[48px] px-[4px] flex items-center justify-between">
                      <div className="flex items-center gap-[12px]">
                        <InfoCircleIcon3 />
                        <div className="text-14 font-medium">
                          {t("Product Info")}
                        </div>
                      </div>
                      <Show
                        IF={
                          record.PRODUCT_NOTE_GERMAN &&
                          record.PRODUCT_NOTE_ENGLISH
                        }
                      >
                        <Tooltip
                          title={
                            <div className="text-12 leading-18">
                              <ul className="list-disc list-inside">
                                {lang === "de"
                                  ? record.PRODUCT_NOTE_GERMAN?.map(
                                      (o: string) => <li key={o}>{o}</li>
                                    )
                                  : record.PRODUCT_NOTE_ENGLISH?.map(
                                      (o: string) => <li key={o}>{o}</li>
                                    )}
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
                        IF={
                          !record.PRODUCT_NOTE_GERMAN ||
                          !record.PRODUCT_NOTE_ENGLISH
                        }
                      >
                        <div className="text-14 font-bold">-</div>
                      </Show>
                    </div>
                  </div>
                </CustomDiv>

                {/* Recommendation ------------------------------> */}

                <Show
                  IF={["ALL", "NOFOLLOW", "NEW", "EXPLICIT"].includes(section)}
                >
                  <>
                    <Show
                      IF={!suggestionsLoading && !!suggestedProducts?.length}
                    >
                      <div className="font-semibold mt-4 px-[30px] opacity-75">
                        {t("Frequently bought with similar domains:")}
                      </div>
                    </Show>

                    <CustomDiv className="grid grid-cols-3 gap-[22px] py-[12px] text-[#475467]">
                      <Show IF={suggestionsLoading}>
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
                      </Show>
                      <Show IF={!suggestionsLoading}>
                        <>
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
                                  {formatNumber(
                                    Math.round(item.FINAL_PRICE),
                                    lang
                                  )}{" "}
                                  €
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
                                    >
                                      <Tag
                                        color="blue"
                                        style={{ justifyContent: "center" }}
                                        className="rounded-xl! h-[18px]! px-1.5 flex! items-center! justify-center!"
                                      >
                                        <span className="text-10 leading-none">
                                          +{item.NEW_TAGS?.split(",").length}
                                        </span>
                                      </Tag>
                                    </Tooltip>
                                  </Show>
                                </div>
                              </div>
                              <div>
                                <div className="flex justify-end pt-1 gap-2">
                                  <Show IF={!!!project}>
                                    <FavoriteDropdown
                                      product={item?.DOMAIN}
                                      render={(isFav) => (
                                        <CustomButton
                                          iconPosition="end"
                                          className={cn(
                                            "border-0 h-[38px] min-h-[38px] min-w-[38px] text-[#475467] relative group rounded-md",
                                            {
                                              "!bg-[#369F1719]": isFav,
                                            }
                                          )}
                                          icon={
                                            <>
                                              <Show IF={isFav}>
                                                <HeartAddedIcon className="h-[18px] w-[18px] stroke-[#369F17] fade-in-quick stroke-[1.5px] base-icon absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                                              </Show>
                                              <Show IF={!isFav}>
                                                <HeartAddIcon className="h-[18px] w-[18px] stroke-[#475467] group-hover:stroke-red-500 stroke-1" />
                                              </Show>
                                            </>
                                          }
                                        />
                                      )}
                                    />
                                  </Show>

                                  <Show
                                    IF={
                                      !!project &&
                                      customer?.PROJECT_FAVORITES?.findIndex(
                                        (i) =>
                                          i.PROJECT === project &&
                                          i.PRODUCTS?.includes(item?.DOMAIN)
                                      ) > -1
                                    }
                                  >
                                    <OnClickLoading key="unfav">
                                      <CustomButton
                                        iconPosition="end"
                                        className="border-0 h-[38px] min-h-[38px] min-w-[38px] text-[#475467] !bg-[#369F1719] hover:!bg-[#BC1D1219] relative hover-icon-change rounded-md"
                                        icon={
                                          <>
                                            <HeartAddedIcon className="h-[18px] w-[18px] stroke-[#369F17] fade-in-quick stroke-[1.5px] base-icon absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                                            <XCircledIcon className="h-[18px] w-[18px] stroke-[#BC1D12] stroke-[1.5px] hover-icon absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                                          </>
                                        }
                                        onClick={(e) => {
                                          e?.stopPropagation();
                                          handleToggleProjectFav(item?.DOMAIN);
                                        }}
                                      />
                                    </OnClickLoading>
                                  </Show>

                                  <Show
                                    IF={
                                      !!project &&
                                      customer?.PROJECT_FAVORITES?.findIndex(
                                        (i) =>
                                          i.PROJECT === project &&
                                          i.PRODUCTS?.includes(item?.DOMAIN)
                                      ) === -1
                                    }
                                  >
                                    <OnClickLoading key="fav">
                                      <CustomButton
                                        iconPosition="end"
                                        className="border-0 h-[38px] min-h-[38px] min-w-[38px] text-[#475467] hover:!bg-white rounded-md"
                                        icon={
                                          <HeartAddIcon className="h-[18px] w-[18px] stroke-[#475467] stroke-1 fade-in-quick" />
                                        }
                                        onClick={(e) => {
                                          e?.stopPropagation();
                                          handleToggleProjectFav(item?.DOMAIN);
                                        }}
                                      />
                                    </OnClickLoading>
                                  </Show>

                                  <Show IF={isInCart(item) === true}>
                                    <OnClickLoading key="remove">
                                      <CustomButton
                                        iconPosition="end"
                                        className="border-0 h-[38px] min-h-[38px] min-w-[38px] text-[#475467] !bg-[#369F1719] hover:!bg-[#BC1D1219] relative hover-icon-change"
                                        icon={
                                          <>
                                            <SelectIcon className="h-[18px] w-[18px] stroke-[#369F17] fade-in-quick stroke-[1.5px] base-icon absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                                            <XCircledIcon className="h-[18px] w-[18px] stroke-[#BC1D12] stroke-[1.5px] hover-icon absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                                          </>
                                        }
                                        onClick={(e) => {
                                          e?.stopPropagation();
                                          updateCart("REMOVE", [
                                            { PRODUCT: item.DOMAIN },
                                          ]);
                                        }}
                                      />
                                    </OnClickLoading>
                                  </Show>

                                  <Show IF={isInCart(item) === false}>
                                    <OnClickLoading key="add">
                                      <Button
                                        iconPosition="end"
                                        className="h-[38px]! w-[38px]! min-w-[38px] border-0 rounded-md bg-[#3D50EA]! hover:bg-[#3D50EA]! hover:bg-opacity-60!"
                                        icon={
                                          <CartIcon className="fade-in-quick h-[18px] w-[18px] stroke-white -ml-[1px]" />
                                        }
                                        onClick={(e) => {
                                          e?.stopPropagation();
                                          updateCart("ADD", [
                                            {
                                              PRODUCT: item.DOMAIN,
                                              EXPLICIT_CONTENT:
                                                section.startsWith("EXPLICIT"),
                                              IS_PRIME: item.IS_PRIME,
                                            },
                                          ]);
                                        }}
                                      />
                                    </OnClickLoading>
                                  </Show>
                                </div>
                                <div className="flex justify-end">
                                  <button
                                    onClick={() => setSelectedProduct(item)}
                                    className="mt-[10px] text-[13px] text-[#3D50EA] font-semibold flex items-center"
                                  >
                                    <span className="whitespace-nowrap leading-20">
                                      {t("More info")}
                                    </span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </>
                      </Show>
                    </CustomDiv>
                  </>
                </Show>
              </>
            ),
          },
        ]}
      />

      <SuggestedProductInfoModal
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
}

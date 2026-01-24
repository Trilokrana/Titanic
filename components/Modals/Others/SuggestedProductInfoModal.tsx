import Modal from "@/components/Customized/Modal";
import {
  AdultIcon,
  AhrefIcon2,
  BtcIcon,
  CbdIcon,
  CheckVerifiedIcon,
  CopyIcon2,
  DiceIcon,
  DocIcon,
  ExportIcon,
  InfoCircleIcon3,
  LanguageIcon,
  LinkIcon2,
  MozIcon2,
  PercentageIcon,
  R_DIcon,
  SistrixIcon2,
  TimerIcon,
  TobaccoIcon,
} from "@/components/Icons";
import Show from "@/components/Others/Show";
import { CustomButton } from "@/styles/ProductTableStyles";
import { ITrafficData } from "@/types/product";
import Axios from "@/utils/axios";
import { formatNumber } from "@/utils/functions";
import { ModalProps, Spin, Tooltip } from "antd";
import { cn } from "@/utils/cn";
import copy from "copy-to-clipboard";
import { useLocale, useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import React, { useEffect, useState } from "react";
import { useMessage } from "@/hooks/useMessage";

const TrafficChart = dynamic(() => import("@/components/Chart/TrafficChart"), {
  ssr: false,
});

interface SuggestedProductInfoModalProps extends ModalProps {
  product: any;
  section: string;
}

const SuggestedProductInfoModal = ({
  product,
  section,
  ...props
}: SuggestedProductInfoModalProps) => {
  const t = useTranslations("Dashboard");
  const lang = useLocale();

  const [trafficData, setTrafficData] = useState<ITrafficData[]>([]);
  const [trafficLoading, setTrafficLoading] = useState(false);
  const message = useMessage();

  const EXPLICIT_SUBJECTS =
    product?.EXPLICIT_SUBJECTS_TEMP?.split(", ")?.map((item: string) =>
      item.trim()
    ) ?? [];

  const fetchTrafficData = React.useCallback(() => {
    if (!product?.DOMAIN) return;
    setTrafficLoading(true);
    Axios.post("/api/v2/backlinks/get-traffic-history", {
      domain: product?.DOMAIN,
      pid: product?.ID,
      price: product?.PRICE,
    })
      .then(({ data }) => setTrafficData(data))
      .catch((error: any) => console.log(error.message))
      .finally(() => setTrafficLoading(false));
  }, [product?.DOMAIN, product?.ID, product?.PRICE]);

  useEffect(() => {
    fetchTrafficData();
  }, [fetchTrafficData]);

  return (
    <Modal
      {...props}
      footer={null}
      title={
        <div className="flex items-center gap-4">
          <div>{product?.DOMAIN}</div>
          <div className={cn("flex items-center gap-2")}>
            <CustomButton
              icon={
                <CopyIcon2 className="stroke-[#475467BF] h-[18px] w-[18px] " />
              }
              className={cn(
                "hover-icon-75 border-0 !h-[38px] !w-[38px] !p-0 !bg-white hover:!bg-[#F4F7FA]"
              )}
              onClick={(e) => {
                e?.stopPropagation();
                message.success(t("Copied to clipboard!"));
                copy(product?.DOMAIN);
              }}
            />
            <CustomButton
              icon={
                <ExportIcon className="stroke-[#475467BF] h-[18px] w-[18px]" />
              }
              target="_blank"
              href={`https://${product?.DOMAIN}`}
              className={cn(
                "hover-icon-75 border-0 !h-[38px] !w-[38px] !p-0  !bg-white hover:!bg-[#F4F7FA]"
              )}
              onClick={(e) => {
                e?.stopPropagation();
              }}
            />
          </div>
        </div>
      }
      className="!w-[800px]"
    >
      <Show IF={!!product}>
        <>
          <Show IF={section === "EXPLICIT"}>
            <div className="mb-[24px] flex gap-4">
              <div className="font-semibold">Explicit Topics:</div>
              <div className="flex items-center gap-3">
                <Tooltip
                  placement="top"
                  title={t("Gambling/Casino")}
                  color="#475467"
                  styles={{
                    body: {
                      padding: "8px 12px",
                      color: "#FFFFFF",
                    },
                  }}
                >
                  <DiceIcon
                    className={cn({
                      "stroke-[#C5CBD4]":
                        !!!EXPLICIT_SUBJECTS?.includes("Gambling/Casino"),
                    })}
                  />
                </Tooltip>

                <Tooltip
                  placement="top"
                  title={t("CBD/Cannabis")}
                  color="#475467"
                  styles={{
                    body: {
                      padding: "8px 12px",
                      color: "#FFFFFF",
                    },
                  }}
                >
                  <CbdIcon
                    className={cn({
                      "stroke-[#C5CBD4]":
                        !!!EXPLICIT_SUBJECTS?.includes("CBD/Cannabis"),
                    })}
                  />
                </Tooltip>

                <Tooltip
                  placement="top"
                  title={t("Tobacco/Vape")}
                  color="#475467"
                  styles={{
                    body: {
                      padding: "8px 12px",
                      color: "#FFFFFF",
                    },
                  }}
                >
                  <TobaccoIcon
                    className={cn({
                      "stroke-[#C5CBD4]":
                        !!!EXPLICIT_SUBJECTS?.includes("Tobacco/Vape"),
                    })}
                  />
                </Tooltip>

                <Tooltip
                  placement="top"
                  title={t("Crypto/Forex")}
                  color="#475467"
                  styles={{
                    body: {
                      padding: "8px 12px",
                      color: "#FFFFFF",
                    },
                  }}
                >
                  <BtcIcon
                    className={cn({
                      "stroke-[#C5CBD4]":
                        !!!EXPLICIT_SUBJECTS?.includes("Crypto/Forex"),
                    })}
                  />
                </Tooltip>

                <Tooltip
                  placement="top"
                  title={t("Adult/Dating")}
                  color="#475467"
                  styles={{
                    body: {
                      padding: "8px 12px",
                      color: "#FFFFFF",
                    },
                  }}
                >
                  <div>
                    <AdultIcon
                      stroke={
                        !!!EXPLICIT_SUBJECTS?.some((subject: string) =>
                          ["EROTIC", "Adult/Dating"].includes(subject)
                        )
                          ? "#C5CBD4"
                          : "#475467"
                      }
                      fill={
                        !!!EXPLICIT_SUBJECTS?.some((subject: string) =>
                          ["EROTIC", "Adult/Dating"].includes(subject)
                        )
                          ? "#C5CBD4"
                          : "#475467"
                      }
                    />
                  </div>
                </Tooltip>
              </div>
            </div>
          </Show>

          <div className="flex flex-col justify-between items-center w-full rounded-[4px] border border-[#EAECF0]">
            <div className="p-[24px] w-full">
              <div className="text-14 text-[#475467] font-semibold">
                {t("Organic Traffic")}
              </div>
              <div className="mt-[8px] text-[24px] text-[#0080FF] font-semibold">
                {product?.TRAFFIC !== null
                  ? formatNumber(product?.TRAFFIC, lang)
                  : " -"}
              </div>
            </div>
            {!trafficLoading ? (
              <TrafficChart height={150} data={trafficData} />
            ) : (
              <div className="h-[165px]">
                <Spin />
              </div>
            )}
          </div>

          <div className="mt-[24px] flex px-[24px] pt-[24px] pb-[8px] gap-[48px] rounded-[4px] border border-[#EAECF0]">
            <div className="w-full">
              <div className="text-14 font-semibold mb-[12px] pl-1">
                {t("Metrics")}
              </div>

              <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
                <div className="flex items-center gap-[12px]">
                  <AhrefIcon2 />
                  <div className="text-14 font-medium">Domain Rating (DR)</div>
                </div>
                <div className="text-14 font-bold">
                  {product?.DR !== null ? product?.DR : " -"}
                </div>
              </div>

              <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
                <div className="flex items-center gap-[12px]">
                  <AhrefIcon2 />
                  <div className="text-14 font-medium">
                    Referring Domains (RD)
                  </div>
                </div>
                <div className="text-14 font-bold">
                  {product?.RD !== null
                    ? formatNumber(product?.RD, lang)
                    : " -"}
                </div>
              </div>

              <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
                <div className="flex items-center gap-[12px]">
                  <AhrefIcon2 />
                  <div className="text-14 font-medium">Linked Domains (LD)</div>
                </div>
                <div className="text-14 font-bold">
                  {product?.LD !== null
                    ? formatNumber(product?.LD, lang)
                    : " -"}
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
                  {product?.RL_RATIO !== null
                    ? formatNumber(product?.RL_RATIO, lang)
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
                  {product?.DA !== null ? product?.DA : " -"}
                </div>
              </div>

              <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
                <div className="flex items-center gap-[12px]">
                  <MozIcon2 />
                  <div className="text-14 font-medium"> Spam Score (SPS)</div>
                </div>
                <div className="text-14 font-bold">
                  {product?.SS !== null ? product?.SS : " -"}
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
                  {product?.SI !== null
                    ? formatNumber(product?.SI, lang)
                    : " -"}
                </div>
              </div>
            </div>

            <div className="w-full">
              <div className="text-14 font-semibold mb-[12px] pl-1">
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
                  {product?.AVERAGE_DELIVERY_DAYS
                    ? t("approx days", {
                        days:
                          product?.AVERAGE_DELIVERY_DAYS > 3 &&
                          !!product?.IS_PRIME
                            ? 3
                            : product?.AVERAGE_DELIVERY_DAYS,
                      })
                    : !!product?.IS_PRIME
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
                    "!text-[#B54708]": product?.PRODUCT_LINK_TYPE == "NOFOLLOW",
                  })}
                >
                  {product?.PRODUCT_LINK_TYPE?.length
                    ? product?.PRODUCT_LINK_TYPE
                    : "dofollow"}
                </div>
              </div>

              <div className="h-[48px] px-[4px] flex items-center justify-between border-b border-[#EAECF0]">
                <div className="flex items-center gap-[12px]">
                  <LanguageIcon className="stroke-[#757E8D]" />
                  <div className="text-14 font-medium">{t("Language")}</div>
                </div>
                <div className="text-14 font-bold">{product?.LANGUAGE}</div>
              </div>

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
                  <div className="text-14 font-medium">
                    {t("Acceptance Rate")}
                  </div>
                </div>
                <div className="text-14 font-bold">
                  {!!product?.ACCEPTANCE_RATE
                    ? `${product?.ACCEPTANCE_RATE}%`
                    : " -"}
                </div>
              </div>

              <div className="h-[48px] px-[4px] flex items-center justify-between">
                <div className="flex items-center gap-[12px]">
                  <InfoCircleIcon3 />
                  <div className="text-14 font-medium">{t("Product Info")}</div>
                </div>
                <Show
                  IF={
                    !!product?.PRODUCT_NOTE_GERMAN &&
                    !!product?.PRODUCT_NOTE_ENGLISH
                  }
                >
                  <Tooltip
                    title={
                      <div className="text-12 leading-18">
                        <ul className="list-disc list-inside">
                          {lang === "de"
                            ? product?.PRODUCT_NOTE_GERMAN?.map((o: string) => (
                                <li>{o}</li>
                              ))
                            : product?.PRODUCT_NOTE_ENGLISH?.map(
                                (o: string) => <li>{o}</li>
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
                    !!!product?.PRODUCT_NOTE_GERMAN ||
                    !!!product?.PRODUCT_NOTE_ENGLISH
                  }
                >
                  <div className="text-14 font-bold">-</div>
                </Show>
              </div>
            </div>
          </div>
        </>
      </Show>
    </Modal>
  );
};

export default SuggestedProductInfoModal;

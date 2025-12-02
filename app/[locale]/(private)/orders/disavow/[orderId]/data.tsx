"use client";
import Button from "@/components/Customized/Button";
import {
  CancelledStepDotIcon,
  CheckMarkIcon,
  CopyIcon,
  PendingStepDotIcon,
  ProcessStepDotIcon,
} from "@/components/Icons";
import CustomizeDisavowOrderModal from "@/components/Modals/OrderFlow/CustomizeDisavowOrderModal";
import BasicMeta from "@/components/Others/BasicMeta";
import FileDownloadButton from "@/components/Others/FileDownloadButton";
import { useShared } from "@/context/SharedContext";
import { IDisavowOrder } from "@/types/disavow";
import Axios from "@/utils/axios";
import {
  addCurrency,
  downloadFile,
  formatNumber,
  truncate,
} from "@/utils/functions";
import { DownloadOutlined } from "@ant-design/icons";
import { Steps, StepsProps, Tabs, Tooltip, message } from "antd";
import clsx from "clsx";
import copy from "copy-to-clipboard";
import { Spin } from "antd";
import moment from "moment";

import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import styled from "styled-components";
import { useRouter } from "@/i18n/routing";

const CustomTabs = styled(Tabs)`
  & .ant-tabs-tab {
    font-size: 14px !important;
    font-weight: 500;
    color: #344054;
  }

  & .ant-tabs-ink-bar {
    background-color: #3466ca !important;
  }
`;

const CustomSteps = styled(Steps)`
  & .ant-steps-item-title {
    font-weight: 400 !important;
    font-size: 14px;
  }

  & .ant-steps-item-icon {
    height: 30px !important;
    width: 30px !important;
    margin-top: 0 !important;
  }

  & .ant-steps-item-content {
    height: 60px !important;
  }

  & .ant-steps-item-tail::after {
    height: 20px !important;
    /* top: 18px !important; */
    margin-top: 6px !important;
  }
  & .ant-steps-item-tail::after {
    margin-left: 14px !important;
    width: 2px !important;
    background-color: #f5f8fa !important;
  }

  & .cancelled {
    & .ant-steps-item-title {
      color: #b54708 !important;
      font-weight: 600 !important;
    }
    & .ant-steps-item-content {
      height: 100px !important;
    }
    & .ant-steps-item-subtitle {
      display: block;
      margin-left: 0 !important;
      margin-top: 10px;
      color: #b54708;
      font-size: 14px;
      font-weight: 400;
      line-height: 20px;
    }
  }
`;

export default function OrderDetailsPage() {
  const t = useTranslations("Orders");
  const lang = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { customer } = useShared();

  const [order, setOrder] = useState<IDisavowOrder>({} as IDisavowOrder);
  const [loading, setLoading] = useState(true);
  const [customizeModalVisible, setCustomizeModalVisible] = useState(false);

  const toggleCustomizeOrderModal = () => {
    setCustomizeModalVisible(!customizeModalVisible);
  };

  const handleCustomizeOrderComplete = (newData: IDisavowOrder) => {
    if (!!newData?.ID) {
      setOrder(newData);
      setCustomizeModalVisible(false);
    } else {
      setLoading(false);
      setCustomizeModalVisible(false);
    }
  };

  const getCustomStepsItems = () => {
    if (order.STATUS === "CANCELLED") {
      return [
        { title: t("Customize Order") },
        {
          title: t("Order cancelled"),
          className: "cancelled",
          subTitle: "Your payment has been credited to your balance.",
        },
      ];
    } else {
      return [
        { title: t("Customize Order") },
        {
          title: t("Proceeding"),
        },
        {
          title: t("Finished"),
        },
      ];
    }
  };

  const getCustomStepsCurrent = () => {
    if (order.STATUS === "CANCELLED") {
      return 2;
    } else if (order.STATUS === "CUSTOMIZED") {
      return 1;
    } else if (order.STATUS === "FINISHED") {
      return 4;
    } else {
      // Determine the current step based on order.STATUS
      const validStatuses = ["PLACED", "CUSTOMIZED", "PROCEEDING"];
      const currentIndex = validStatuses.indexOf(order.STATUS as string);
      return currentIndex >= 0 ? currentIndex : 0;
    }
  };

  const fetchOrder = async () => {
    const orderResp = await Axios.post("/api/v2/disavow/get-order", {
      order_id: searchParams.get("orderId"),
    }).then((res) => res.data);

    if (!!orderResp.ID) {
      setOrder({ ...orderResp });
    }

    setLoading(false);
  };

  useEffect(() => {
    if (loading) {
      fetchOrder();
    }
  }, [loading]);

  useEffect(() => {
    if (searchParams.get("customize") === "true" && !loading) {
      toggleCustomizeOrderModal();
    }
    console.log("Query parameters: ", searchParams);
  }, [searchParams, loading]);

  const customDot: StepsProps["progressDot"] = (
    dot,
    { status, index, title }
  ) => {
    if (title === "Order cancelled") {
      return <CancelledStepDotIcon />;
    } else if (status === "finish") {
      return <CheckMarkIcon />;
    } else if (status === "process") {
      return <ProcessStepDotIcon />;
    } else {
      return <PendingStepDotIcon />;
    }
  };

  if (loading) {
    return (
      <div className="h-[80vh] w-full flex items-center justify-center">
        <Spin />
      </div>
    );
  }

  return (
    <>
      <BasicMeta title={t("Orders")} />
      <div>
        {!loading && !!order.ID && (
          <CustomizeDisavowOrderModal
            show={customizeModalVisible}
            order={order}
            onClose={toggleCustomizeOrderModal}
            onCustomizeComplete={handleCustomizeOrderComplete}
          />
        )}

        <div className="text-content grid gap-5 grid-cols-3">
          <div className="col-span-2 bg-white rounded-[8px]">
            <div className="h-[80px] px-[32px] text-content text-22 font-semibold flex items-center">
              <div className="flex gap-1 items-center">
                <span>Disavow</span>
              </div>
            </div>

            <div className="border-b border-secondary"></div>

            <CustomTabs tabBarStyle={{ padding: "0 32px", height: 70 }}>
              <Tabs.TabPane key="1" tab={t("Overview")}>
                <div>
                  <div className="px-[32px] pb-[32px] pt-[16px]">
                    <div className="border border-[#EEF0F3] rounded-[8px]">
                      <div className="text-content p-[32px]">
                        <div className="mb-[20px] text-16 font-semibold">
                          {t("Delivery")}
                        </div>

                        <div className="flex items-center gap-3">
                          <CopyContentBox
                            label={t("Disavow File")}
                            value={
                              order.FILE_LINK?.length
                                ? `${order.ID}-DISAVOW.txt`
                                : null
                            }
                          />
                          {order.FILE_LINK && (
                            <FileDownloadButton
                              fileLink={order.FILE_LINK}
                              fileName={`${order.ID}-DISAVOW.txt`}
                            />
                          )}
                        </div>
                        <div className="mt-[12px]">
                          {t("How to use the Disavow File?")}{" "}
                          <a
                            className="text-primary"
                            target="_blank"
                            href={
                              customer.LANGUAGE == "de"
                                ? "https://api.linkbroker.de/storage/v1/object/public/public_files//Disavow%20Tool%20-%20Anleitung.pdf"
                                : "https://api.linkbroker.de/storage/v1/object/public/public_files//%20Disavow%20Tool%20-%20Step%20by%20Step.pdf"
                            }
                          >
                            {t("See here")}
                          </a>
                        </div>
                      </div>

                      <div className="border-b border-secondary"></div>

                      <div className="p-[32px]">
                        <div className="mb-[14px] text-16 text-content font-semibold">
                          {t("Information")}
                        </div>

                        {order.STATUS === "PLACED" ? (
                          <div className="text-14">
                            {t.rich("please customize your order now", {
                              link: (chunks) => (
                                <span
                                  className="font-semibold text-[#B54708] hover:opacity-70 cursor-pointer"
                                  onClick={toggleCustomizeOrderModal}
                                >
                                  {chunks}
                                </span>
                              )
                            })}
                          </div>
                        ) : (
                          <div className="grid gap-[14px]">
                            <CopyContentBox
                              copyBtn
                              label={t("Project")}
                              value={order.DOMAIN}
                            />
                            {order.RD_LINK?.length ? (
                              <div className="flex items-center gap-3">
                                <CopyContentBox
                                  label={t("RD Domains")}
                                  value={
                                    order.RD_LINK?.length
                                      ? `${order.ID}-RD.${order.RD_LINK?.split("/")
                                        ?.find((i) => i?.includes(order.ID))
                                        ?.split(".")[1] ?? "csv"
                                      }`
                                      : null
                                  }
                                />
                                <FileDownloadButton
                                  fileLink={order.RD_LINK}
                                  fileName={`${order.ID}-RD.${order.RD_LINK?.split("/")
                                      ?.find((i) => i?.includes(order.ID))
                                      ?.split(".")[1] ?? "csv"
                                    }`}
                                />
                              </div>
                            ) : (
                              <CopyContentBox
                                copyBtn
                                label={t("RD Domains")}
                                value={order.RD_LINK ?? ""}
                              />
                            )}
                            <CopyContentBox
                              large
                              label={t("Notes")}
                              value={order.ADDITIONAL_INFORMATION}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Tabs.TabPane>
            </CustomTabs>
          </div>

          <div className="col-span-1 flex flex-col gap-[28px]">
            <div className="bg-white rounded-[8px]">
              <div className="h-[56px] px-[24px] font-medium border-b border-secondary flex items-center">
                {t("Order")}
              </div>

              <div className="px-[24px] pb-[12px] text-content">
                <div className="h-[44px] border-b border-[rgb(238,240,243)] flex justify-between items-center">
                  <span className="text-14">{t("Date")}</span>
                  <span className="text-14 font-medium">
                    {moment(order?.CREATED_AT).format("DD.MM.YYYY")}
                  </span>
                </div>
                <div className="h-[44px] border-b border-[#EEF0F3] flex justify-between items-center">
                  <span className="text-14">{t("Order ID")}</span>
                  <span className="text-14 font-medium">#{order?.ID}</span>
                </div>
                <div className="h-[44px] border-b border-[#EEF0F3] flex justify-between items-center">
                  <span className="text-14">{t("Invoice")}</span>
                  <Tooltip
                    title={
                      !order.SESSION_ID?.length
                        ? t("Disabled since paid with balance")
                        : "Invoice not available."
                      // ? t("Invocie not available before order completion!")
                    }
                    open={
                      order.SESSION_ID?.length && order.STATUS != "CANCELLED"
                        ? false
                        : undefined
                    }
                  >
                    <Button
                      block
                      size="large"
                      type="link"
                      disabled={
                        !order.SESSION_ID?.length || order.STATUS == "CANCELLED"
                      }
                      target="_blank"
                      href={`/api/v2/orders/get-invoice?sessionId=${order.SESSION_ID}&orderId=${order.ID}`}
                      className={clsx(
                        "text-primary text-14 p-[0!important] font-semibold !w-fit"
                      )}
                    >
                      Download
                    </Button>
                  </Tooltip>
                </div>
                <div className="min-h-[44px] my-[10px] flex justify-between items-center">
                  <span className="text-14">{t("Price")}</span>
                  <span className="text-24 font-bold">
                    {addCurrency(formatNumber(order?.PRICE, lang, true), lang)}
                  </span>
                </div>

                {order.STATUS === "PLACED" && (
                  <Button
                    block
                    size="large"
                    type="text"
                    $color="#FFFAEB"
                    className="mt-[16px] text-[#B54708] font-semibold border-[#FEDF89] hover:opacity-[0.5!important]"
                    onClick={() => {
                      toggleCustomizeOrderModal();
                    }}
                  >
                    {t("Customize Order")}!
                  </Button>
                )}
              </div>
            </div>

            <div className="bg-white rounded-[8px]">
              <Tooltip
                title={
                  <div className="text-12 leading-18">
                    Here you can now view a detailed sequence of your order.
                  </div>
                }
                color="#475467"
                overlayInnerStyle={{
                  padding: "8px 12px",
                  color: "#FFFFFF",
                }}
                placement="left"
              >
                <div className="h-[65px] px-[24px] flex items-center justify-between">
                  <div className="text-content text-16 font-semibold">
                    Status
                  </div>
                </div>
              </Tooltip>

              <div className="w-full border-t border-[#E9EBEF]"></div>
              <div className="text-content p-[24px] pb-0 text-14 leading-24">
                <CustomSteps
                  direction="vertical"
                  current={getCustomStepsCurrent()}
                  progressDot={customDot}
                  items={getCustomStepsItems()}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

const CopyContentBox = ({
  label,
  value,
  copyBtn = false,
  large = false,
}: {
  label: string;
  value: any;
  copyBtn?: boolean;
  large?: boolean;
}) => {
  const t = useTranslations("Orders");

  return (
    <div
      className={clsx(
        "content-box flex-1 rounded-[8px] border border-[#EEF0F3] flex",
        {
          "h-[40px]": !large,
          "h-[90px]": large,
        }
      )}
    >
      <div className="px-[12px] py-[8px] leading-24 h-full min-w-[170px] w-[170px] border-r border-[#EEF0F3] text-14 text-content font-semibold">
        {label}
      </div>
      <div
        className={clsx(
          "pl-[12px] pr-[6px] leading-24 py-[8px] h-full w-full text-14 text-content flex justify-between items-center",
          {
            "!items-start": large,
          }
        )}
      >
        {value && value.length > 64 ? (
          <Tooltip title={value}>
            <span className="">{truncate(value, 64)}</span>
          </Tooltip>
        ) : (
          <span className="">{value ? value : "N/A"}</span>
        )}

        {copyBtn && (
          <div className="!min-w-[32px] flex justify-end">
            <Button
              icon={<CopyIcon />}
              type="text"
              disabled={!value?.length || !!!value}
              onClick={() => {
                if (value?.length) {
                  copy(value);
                  message.success(`${t("COPIED")}`);
                }
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};



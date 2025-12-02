"use client";
import Button from "@/components/Customized/Button";
import {
  CancelledStepDotIcon,
  CheckMarkIcon,
  CopyIcon,
  PendingStepDotIcon,
  ProcessStepDotIcon,
} from "@/components/Icons";
import CustomizePressReleaseOrderModal from "@/components/Modals/OrderFlow/CustomizePressReleaseOrderModal";
import OrderTextApproval from "@/components/Orders/OrderTextApproval";
import PressReleaseOrderTextApproval from "@/components/Orders/PressReleaseOrderTextApproval";
import BasicMeta from "@/components/Others/BasicMeta";
import FileDownloadButton from "@/components/Others/FileDownloadButton";
import { useShared } from "@/context/SharedContext";
import { IPressReleaseOrder } from "@/types/press-release";
import Axios from "@/utils/axios";
import { addCurrency, formatNumber, truncate } from "@/utils/functions";
import { Steps, StepsProps, Tabs, Tooltip, message } from "antd";
import clsx from "clsx";
import copy from "copy-to-clipboard";
import { Spin } from "antd";
import moment from "moment";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import styled from "styled-components";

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
  const { get } = useSearchParams();
  const { customer } = useShared();


  const [order, setOrder] = useState<IPressReleaseOrder>(
    {} as IPressReleaseOrder
  );
  const [loading, setLoading] = useState(true);
  const [customizeModalVisible, setCustomizeModalVisible] = useState(false);

  const toggleCustomizeOrderModal = () => {
    setCustomizeModalVisible(!customizeModalVisible);
  };

  const handleApprove = (data: IPressReleaseOrder) => {
    setOrder(data);
  };

  const handleCustomizeOrderComplete = (newData: IPressReleaseOrder) => {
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
        { title: t("Content creation") },
        {
          title: t("Content approval"),
          subTitle:
            order.CONTENT_LINK?.length && !order.CONTENT_APPROVED
              ? t("action")
              : undefined,
        },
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
    const { STATUS, CONTENT_LINK, CONTENT_APPROVED } = order;

    if (STATUS === "CANCELLED") return 2;
    if (STATUS === "FINISHED") return 5;

    if (STATUS === "CUSTOMIZED") {
      return CONTENT_LINK?.length ? (CONTENT_APPROVED ? 3 : 2) : 1;
    }

    // Determine the current step based on STATUS
    const validStatuses = ["PLACED", "CUSTOMIZED", "PROCEEDING"];
    return Math.max(validStatuses.indexOf(STATUS), 0);
  };

  const fetchOrder = async () => {
    const orderResp = await Axios.post("/api/v2/press-release/get-order", {
      order_id: get("orderId"),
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
    if (query.customize === "true" && !loading) {
      toggleCustomizeOrderModal();
    }
    console.log("Query parameters: ", query);
  }, [query, loading]);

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
          <CustomizePressReleaseOrderModal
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
                <span>{t("Press Release")}</span>
              </div>
            </div>

            <div className="border-b border-secondary"></div>

            <CustomTabs tabBarStyle={{ padding: "0 32px", height: 70 }}>
              <Tabs.TabPane key="1" tab={t("Overview")}>
                <div>
                  <div className="px-[32px] pb-[32px] pt-[16px]">
                    {order.CONTENT_LINK?.length && (
                      <PressReleaseOrderTextApproval
                        order={order}
                        onApprove={handleApprove}
                        expand={
                          order.CONTENT_LINK?.length > 0 &&
                          !order.CONTENT_APPROVED
                        }
                      />
                    )}

                    <div className="border border-[#EEF0F3] rounded-[8px]">
                      <div className="text-content p-[32px]">
                        <div className="mb-[20px] text-16 font-semibold">
                          {t("Delivery")}
                        </div>

                        <div className="flex items-center gap-3">
                          <CopyContentBox
                            label={t("Press Release Report")}
                            value={
                              order.REPORT_LINK?.length
                                ? `${order.ID}-Report.pdf`
                                : null
                            }
                          />
                          {order.REPORT_LINK && (
                            <FileDownloadButton
                              fileLink={order.REPORT_LINK}
                              fileName={`${order.ID}-Report.pdf`}
                            />
                          )}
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
                              label={t("Link Target")}
                              value={order.LINK_TARGET ?? ""}
                            />
                            <CopyContentBox
                              copyBtn
                              label={t("Anchor Text")}
                              value={order.ANCHOR_TEXT}
                            />
                            <CopyContentBox
                              copyBtn
                              label={t("PR Type")}
                              value={order.TYPE}
                            />
                            <CopyContentBox
                              copyBtn
                              label={t("Industry/Category")}
                              value={order.TOPIC}
                            />
                            <CopyContentBox
                              copyBtn
                              label={t("Language")}
                              value={order.LANGUAGE}
                            />
                            <CopyContentBox
                              copyBtn
                              label={t("Title")}
                              value={order.TITLE}
                            />
                            <CopyContentBox
                              copyBtn
                              label={t("Notes")}
                              value={order.NOTES}
                            />
                            <CopyContentBox
                              copyBtn
                              label={t("YouTube Video")}
                              value={order.YOUTUBE_VIDEO}
                            />
                          </div>
                        )}
                      </div>

                      {order.COMPANY_NAME?.length && (
                        <>
                          <div className="border-b border-secondary"></div>

                          <div className="p-[32px]">
                            <div className="mb-[14px] text-16 text-content font-semibold">
                              {t("Company Information")}
                            </div>

                            <div className="grid gap-[14px]">
                              <CopyContentBox
                                copyBtn
                                label={t("Company")}
                                value={order.COMPANY_NAME}
                              />
                              <CopyContentBox
                                copyBtn
                                label={t("First Name")}
                                value={order.COMPANY_FNAME}
                              />
                              <CopyContentBox
                                copyBtn
                                label={t("Last Name")}
                                value={order.COMPANY_LNAME}
                              />
                              <CopyContentBox
                                copyBtn
                                label={t("Address")}
                                value={order.COMPANY_ADDRESS}
                              />
                              <CopyContentBox
                                copyBtn
                                label={t("Country")}
                                value={order.COMPANY_COUNTRY}
                              />
                              <CopyContentBox
                                copyBtn
                                label={t("City")}
                                value={order.COMPANY_CITY}
                              />
                              <CopyContentBox
                                copyBtn
                                label={t("Postal Code")}
                                value={order.COMPANY_POSTAL_CODE}
                              />
                              <CopyContentBox
                                copyBtn
                                label={t("Email")}
                                value={order.COMPANY_EMAIL}
                              />
                              <CopyContentBox
                                copyBtn
                                label={t("Website")}
                                value={order.COMPANY_WEBSITE}
                              />
                              <CopyContentBox
                                copyBtn
                                label={t("Company Description")}
                                value={order.COMPANY_DESCRIPTION}
                              />
                            </div>
                          </div>

                          <div className="border-b border-secondary"></div>

                          <div className="p-[32px]">
                            <div className="mb-[14px] text-16 text-content font-semibold">
                              {t("Press Contact Information")}
                            </div>

                            <div className="grid gap-[14px]">
                              <CopyContentBox
                                copyBtn
                                label={t("Company")}
                                value={order.PC_COMPANY}
                              />
                              <CopyContentBox
                                copyBtn
                                label={t("First Name")}
                                value={order.PC_FNAME}
                              />
                              <CopyContentBox
                                copyBtn
                                label={t("Last Name")}
                                value={order.PC_LNAME}
                              />
                              <CopyContentBox
                                copyBtn
                                label={t("Address")}
                                value={order.PC_ADDRESS}
                              />
                              <CopyContentBox
                                copyBtn
                                label={t("Country")}
                                value={order.PC_COUNTRY}
                              />
                              <CopyContentBox
                                copyBtn
                                label={t("City")}
                                value={order.PC_CITY}
                              />
                              <CopyContentBox
                                copyBtn
                                label={t("Postal Code")}
                                value={order.PC_POSTAL_CODE}
                              />
                              <CopyContentBox
                                copyBtn
                                label={t("Email")}
                                value={order.PC_EMAIL}
                              />

                              {order.IMAGE?.length ? (
                                <div className="flex items-center gap-3">
                                  <CopyContentBox
                                    label={t("Image")}
                                    value={
                                      order.IMAGE?.length
                                        ? `${order.ID}-THUMBNAIL.${order.IMAGE?.split("/")
                                          ?.find((i) =>
                                            i?.includes(order.ID)
                                          )
                                          ?.split(".")[1] ?? "csv"
                                        }`
                                        : null
                                    }
                                  />
                                  <FileDownloadButton
                                    fileLink={order.IMAGE}
                                    fileName={`${order.ID}-THUMBNAIL.${order.IMAGE?.split("/")
                                      ?.find((i) => i?.includes(order.ID))
                                      ?.split(".")[1] ?? "png"
                                      }`}
                                  />
                                </div>
                              ) : (
                                <CopyContentBox
                                  copyBtn
                                  label={t("RD Domains")}
                                  value={order.IMAGE ?? ""}
                                />
                              )}
                            </div>
                          </div>
                        </>
                      )}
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

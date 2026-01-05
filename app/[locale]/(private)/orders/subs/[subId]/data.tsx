"use client";
import Button from "@/components/Customized/Button";
import { CopyIcon } from "@/components/Icons";
import BasicMeta from "@/components/Others/BasicMeta";
import {
  getTitle,
  PremiumContentMeetLinkDE,
  PremiumContentMeetLinkEN,
} from "@/data/premium-content";
import {
  IContentSubscription,
  IContentSubscriptionFulfillments,
} from "@/types/premium-content";
import Axios from "@/utils/axios";
import {
  addCurrency,
  createAndOpenLink,
  formatNumber,
  getCurrentSubscriptionPeriod,
  truncate,
} from "@/utils/functions";
import { ChevronUpIcon } from "@heroicons/react/24/outline";
import { App, Collapse, Modal, Tabs } from "antd";
import clsx from "clsx";
import copy from "copy-to-clipboard";
import { Spin } from "antd";
import moment from "moment";
import { useLocale, useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import styled from "styled-components";
import { useMessage } from "@/hooks/useMessage";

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

const CustomCollapse = styled(Collapse)`
  & .ant-collapse-header,
  & .ant-collapse-content-box {
    padding-left: 0 !important;
    padding-right: 0 !important;
  }
  & .ant-collapse-header {
    padding-bottom: 0 !important;
    padding-top: 15px !important;
  }
  & .ant-collapse-content-box {
    padding-top: 15px !important;
  }

  & .ant-collapse-item-active .collapse-btn {
    transform: rotate(180deg);
    position: relative;
    background-color: #fff;
    z-index: 2;
  }

  & .ant-collapse-item-active .ant-collapse-content-box .content-box {
    position: relative;

    &::before {
      content: "";
      width: 2px;
      height: 60px;
      border-radius: 2px;
      background-color: #eef0f3;
      position: absolute;
      left: -30px;
      bottom: 16px;
    }
    &::after {
      content: "";
      width: 16px;
      height: 2px;
      border-radius: 2px;
      background-color: #eef0f3;
      position: absolute;
      left: -30px;
      top: 20px;
    }
  }
`;

export default function OrderDetailsPage() {
  const t = useTranslations("Orders");
  const lang = useLocale();
  const params = useParams();
  const subId = params.subId as string;
  const message = useMessage();
  const { modal } = App.useApp();
  const [subscription, setSubscription] = useState<IContentSubscription>(
    {} as IContentSubscription
  );
  const [fulfillments, setFulfillments] = useState<
    IContentSubscriptionFulfillments[]
  >([]);
  const [loading, setLoading] = useState(true);

  const handleCancelSubscriptionClick = () => {
    let { END } = getCurrentSubscriptionPeriod(subscription.CREATED_AT);

    modal.confirm({
      title: t("Cancel Subscription?"),
      content: t(
        "Are you sure you want to cancel your subscription? Your cancellation will take effect on {{date}}",
        { date: moment(END).format("DD.MM.YYYY") }
      ),
      okText: t("Yes, Cancel!"),
      cancelText: t("Cancel"),
      okType: "danger",
      onOk: async () => {
        await Axios.post("/api/v2/premium-content/cancel-subscription", {
          SUBSCRIPTION_ID: subscription.ID,
        }).then((res) => {
          if (res.data?.success) {
            message.success(t("Subscription cancelled successfully!"));
            // setLoading(true);
            setSubscription((curr) => ({ ...curr, STATUS: "CANCELLED" }));
          }
        });
      },
    });
  };

  const fetchSubscription = useCallback(async () => {
    if (!subId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const [subscriptionsResp, subscriptionFulfillments] = await Promise.all([
        Axios.post("/api/v2/premium-content/get-subscriptions", {
          subId: subId,
        }).then((res) => res.data),
        Axios.post("/api/v2/premium-content/get-subscription-fulfillments", {
          subId: subId,
        }).then((res) => res.data),
      ]);

      if (!!subscriptionsResp.ID) {
        setSubscription({ ...subscriptionsResp });
      }
      if (subscriptionFulfillments?.data?.length) {
        setFulfillments([...subscriptionFulfillments?.data]);
      }
    } catch (error) {
      console.error("Error fetching subscription:", error);
      message.error(t("Failed to load subscription details"));
    } finally {
      setLoading(false);
    }
  }, [subId, message, t]);

  useEffect(() => {
    fetchSubscription();
  }, [fetchSubscription]);

  const tabItems = [
    {
      key: "1",
      label: t("Overview"),
      children: (
        <div>
          <div className="px-[32px] pb-[32px] pt-[16px]">
            <div className="border border-[#EEF0F3] rounded-[8px]">
              <div className="border-b border-secondary"></div>

              <div className="p-[32px]">
                <div className="mb-[14px] text-16 text-content font-semibold">
                  {t("Information")}
                </div>

                <div className="grid gap-[14px]">
                  {fulfillments.map((item, index) => (
                    <CopyContentBox
                      copyBtn
                      key={index}
                      label={index + 1 + ". Document"}
                      value={item.DOC_LINK}
                    />
                  ))}
                </div>
              </div>

              <div className="text-content p-[32px]">
                <div className="mb-[20px] text-16 font-semibold">
                  {t("Plan Details")}
                </div>

                <div className="grid gap-[14px]">
                  <CopyContentBox
                    label={t("Plan")}
                    value={getTitle(subscription.PLAN, false, false)}
                  />

                  <CopyContentBox
                    label={t("Texts Per Month")}
                    value={subscription.TEXTS_PER_MONTH}
                  />

                  <CopyContentBox
                    label={t("CMS Upload")}
                    value={subscription.CMS_UPLOAD ? "Yes" : "N/A"}
                  />

                  <CopyContentBox
                    label={t("Infographic Creation")}
                    value={subscription.INFOGRAPHIC_CREATION ? "Yes" : "N/A"}
                  />
                </div>
              </div>

              <div className="border-b border-secondary"></div>

              <div className="p-[32px]">
                <div className="mb-[14px] text-16 text-content font-semibold">
                  {t("Payment")}
                </div>

                <div className="grid gap-[14px]">
                  <CopyContentBox
                    label={t("Next Invoice")}
                    value={subscription.NEXT_INVOICE}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="h-[80vh] w-full flex items-center justify-center">
        <Spin />
      </div>
    );
  }

  return (
    <>
      <BasicMeta title={t("Subscriptions")} />
      <div>
        <div className="text-content grid gap-5 grid-cols-3">
          <div className="col-span-2 bg-white rounded-[8px]">
            <div className="h-[80px] px-[32px] text-content text-22 font-semibold flex items-center">
              <span>{getTitle(subscription.PLAN, false, false)}</span>
            </div>

            <div className="border-b border-secondary"></div>

            <CustomTabs
              tabBarStyle={{ padding: "0 32px", height: 70 }}
              items={tabItems}
            />
          </div>

          <div className="col-span-1 flex flex-col gap-[28px]">
            <div className="bg-white rounded-[8px]">
              <div className="h-[56px] px-[24px] font-medium border-b border-secondary flex items-center">
                {t("Subscription")}
              </div>

              <div className="px-[24px] pb-[12px] text-content">
                <div className="h-[44px] border-b border-[rgb(238,240,243)] flex justify-between items-center">
                  <span className="text-14">{t("Date")}</span>
                  <span className="text-14 font-medium">
                    {moment(subscription?.CREATED_AT).format("DD.MM.YYYY")}
                  </span>
                </div>
                <div className="h-[44px] border-b border-[#EEF0F3] flex justify-between items-center">
                  <span className="text-14">{t("Susbcription ID")}</span>
                  <span className="text-14 font-medium">
                    #{subscription?.ID}
                  </span>
                </div>
                <div className="min-h-[44px] my-[10px] flex justify-between items-center">
                  <span className="text-14">{t("Price")}</span>
                  <span className="text-24 font-bold">
                    {addCurrency(
                      formatNumber(
                        subscription?.PRICE + (subscription?.EXTRAS_PRICE ?? 0),
                        lang,
                        true
                      ),
                      lang
                    )}
                  </span>
                </div>

                {subscription.STATUS == "ACTIVE" && (
                  <Button
                    block
                    target="_blank"
                    size="large"
                    type="primary"
                    $color="#1A73E8"
                    className="mt-[16px] font-semibold hover:opacity-[0.5!important] !shadow-none"
                    href={
                      lang === "de"
                        ? PremiumContentMeetLinkDE
                        : PremiumContentMeetLinkEN
                    }
                  >
                    {t("Termin buchen!")}
                  </Button>
                )}

                {subscription.STATUS == "ACTIVE" && (
                  <Button
                    block
                    size="large"
                    type="text"
                    $color="transparent"
                    className="mt-[16px] text-[#B54708] font-semibold border-[#B54708]  hover:opacity-[0.5!important]"
                    onClick={handleCancelSubscriptionClick}
                  >
                    {t("Cancel Subscription")}
                  </Button>
                )}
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
  const t = useTranslations("global");
  const message = useMessage();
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
        <span className="">{value ? truncate(value, 35) : "N/A"}</span>
        {copyBtn && (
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
        )}
      </div>
    </div>
  );
};

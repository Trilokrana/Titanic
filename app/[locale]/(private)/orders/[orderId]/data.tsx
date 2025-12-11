"use client";
import Button from "@/components/Customized/Button";
import FormButton from "@/components/Customized/FormButton";
import Ratings from "@/components/Customized/Ratings";
import {
  CancelledStepDotIcon,
  CheckMarkIcon,
  FeaturedIcon,
  PendingStepDotIcon,
  ProcessStepDotIcon,
  CopyIcon,
  FeaturedIconCorrect,
} from "@/components/Icons";
import CancelOrderModalClient from "@/components/Modals/OrderFlow/CancelOrderModalClient";
import CustomizeOrderModal from "@/components/Modals/OrderFlow/CustomizeOrderModal";
import ForumlinksOrderModal from "@/components/Modals/OrderFlow/ForumlinksOrderModal";
import LinkPackageOrderModal from "@/components/Modals/OrderFlow/LinkPackageOrderModal";
import OrderCancelReason from "@/components/Orders/OrderCancelReason";
import OrderPublisherIssue from "@/components/Orders/OrderPublisherIssue";
import OrderStatusActivity from "@/components/Orders/OrderStatusActivity";
import OrderTextApproval from "@/components/Orders/OrderTextApproval";
import Badges from "@/components/Others/Badges";
import BasicMeta from "@/components/Others/BasicMeta";
import Show from "@/components/Others/Show";
import { useShared } from "@/context/SharedContext";
import { OrderFeedbackSchema } from "@/schema/order";
import { IActivityLog, IOrderDetails } from "@/types/order";
import Axios from "@/utils/axios";
import {
  addCurrency,
  formatNumber,
  getProductName,
  truncate,
} from "@/utils/functions";
import supabase from "@/utils/supabase";
import { ChevronUpIcon } from "@heroicons/react/24/outline";
import {
  Collapse,
  Steps,
  StepsProps,
  Tabs,
  Tooltip,
  message,
  Spin,
} from "antd";
import clsx from "clsx";
import copy from "copy-to-clipboard";
import { ErrorMessage, Field, Form, Formik } from "formik";
import moment from "moment";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import styled from "styled-components";
import { useRouter } from "@/i18n/routing";
import CommunityMentionsOrderCustomizeModal from "@/components/Modals/OrderFlow/CommunityMentionsOrderCustomizeModal";

const isDateAfterApril11_2024 = (dateStr: string): boolean =>
  moment(dateStr).isAfter(moment("2024-04-11 23:59:59"));

const getTitle = (activity: IActivityLog) => {
  // get actvity title
  let title = activity.ACTIVITY_TYPE + "_" + activity.ACTIVITY_STATUS;

  if (activity.ACTIVITY_REASON?.length) {
    title += "_" + activity.ACTIVITY_REASON;
  }

  return title;
};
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
  const { orderId } = useParams();
  const searchParams = useSearchParams();
  const { customer } = useShared();

  const [order, setOrder] = useState<IOrderDetails>({} as IOrderDetails);
  const [loading, setLoading] = useState(true);
  const [customizeModalVisible, setCustomizeModalVisible] = useState(false);
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [cancellationReason, setCancellationReason] = useState("");
  const [activities, setActivities] = useState<IActivityLog[]>([]);
  const [visibleBanner, setVisibleBanner] = useState("");
  const [expandBanner, setExpandBanner] = useState(false);

  const toggleCancelOrderModal = () => {
    setCancelModalVisible(!cancelModalVisible);
  };

  const toggleCustomizeOrderModal = () => {
    setCustomizeModalVisible(!customizeModalVisible);
  };

  const handleStatusAction = () => {
    setExpandBanner(true);
    setTimeout(() => {
      setExpandBanner(false);
    }, 500);
  };

  const handleCancelled = () => {
    router.push("/balance");
    setCancelModalVisible(false);
  };

  const handleCancel = (reason: string) => {
    setCancellationReason(reason);
    toggleCancelOrderModal();
  };

  const handleCustomizeOrderComplete = (newData: IOrderDetails) => {
    if (!!newData?.ID) {
      setOrder(newData);
      setCustomizeModalVisible(false);
      fetchActivityLogs();
    } else {
      setLoading(false);
      setCustomizeModalVisible(false);
    }
  };

  const getCustomStepsItems = () => {
    if (order.COMMON_STATUS === "CANCELLED") {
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
          title: t("Inquiry with Publisher"),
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
    if (order.COMMON_STATUS === "CANCELLED") {
      return 2;
    } else if (order.COMMON_STATUS === "FINISHED") {
      return 4;
    } else {
      // Determine the current step based on order.COMMON_STATUS
      const validStatuses = ["PLACED", "CUSTOMIZED", "PROCEEDING"];
      const currentIndex = validStatuses.indexOf(order.COMMON_STATUS as string);
      return currentIndex >= 0 ? currentIndex : 0;
    }
  };

  const isOrderCancellable = () => {
    return (
      order.BACKLINKS_COUNT === 1 &&
      order.COMMON_STATUS === "CUSTOMIZED" &&
      moment().diff(
        moment(
          order.FULFILLMENTS?.[order.FULFILLMENTS.length - 1].CUSTOMIZED_AT
        ),
        "days"
      ) >= 14
    );
  };

  const handleAction = () => {
    // Just Refresh
    setLoading(true);
  };

  const handleApprove = (data: IOrderDetails) => {
    setOrder(data);
    fetchActivityLogs();
  };

  const fetchActivityLogs = async () => {
    await Axios.post("/api/v2/orders/activities/get", {
      orderId: orderId,
    }).then((res) => {
      setActivities(res.data?.data ?? []);
    });
  };

  const fetchOrder = async () => {
    const orderResp = await Axios.post("/api/v2/orders/get-order", {
      order_id: orderId,
    }).then((res) => res.data);

    if (!!orderResp.ID) {
      setOrder({ ...orderResp });
      await fetchActivityLogs();
    }

    setLoading(false);
  };

  // Submit a review starts
  const handleSubmit = async ({ ...values }: any, { resetForm }: any) => {
    const dataToSend = {
      ...values,
      PRODUCT: order.PRODUCT,
      ORDER_ID: order.ID,
    };

    let { data, error } = await (
      await Axios.post("/api/order/give-feedback", dataToSend)
    ).data;

    if (!!error) {
      console.log(error);
      return message.error(error.message);
    }
    // @ts-ignore
    resetForm();
    setOrder({ ...order, FEEDBACK: data });
    fetchActivityLogs();
    message.success(`${t("FEEDBACK_SENT")}`);
  };
  // Submit a review ends

  useEffect(() => {
    if (loading) {
      fetchOrder();
    }
  }, [loading]);

  useEffect(() => {
    const customizeParam = searchParams.get("customize");
    if (customizeParam === "true" && !loading) {
      toggleCustomizeOrderModal();
    }
    console.log("Query parameters: ", customizeParam);
  }, [searchParams, loading]);

  useEffect(() => {
    if (!orderId?.length) return;

    setLoading(true);

    supabase
      .channel("order-activities-changes")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "order_activities",
          filter: "ORDER_ID=eq." + orderId,
        },
        () => {
          fetchOrder();
        }
      )
      .subscribe();
  }, [searchParams]);

  useEffect(() => {
    if (order.COMMON_STATUS === "CANCELLED") return;

    let orderFinished =
      activities?.findIndex((a) => a.ACTIVITY_TYPE === "ORDER_COMPLETED") > -1;
    let orderRated = !!order.FEEDBACK;
    let publisherRejectedIndex = activities?.findIndex((a) =>
      [
        "CONTACTING_PUBLISHER_ACTION_REQUIRED_PUBLISHER_REJECTED",
        "CONTACTING_PUBLISHER_COMPLETED_PUBLISHER_REJECTED",
      ].includes(getTitle(a))
    );
    let publisherRejected = publisherRejectedIndex > -1;
    let publisherNotRespondingIndex = activities?.findIndex((a) =>
      [
        "CONTACTING_PUBLISHER_ACTION_REQUIRED_PUBLISHER_NOT_RESPONDING",
        "CONTACTING_PUBLISHER_COMPLETED_PUBLISHER_NOT_RESPONDING",
      ].includes(getTitle(a))
    );
    let publisherNotResponding = publisherNotRespondingIndex > -1;
    let textApproval = order.TEXT_APPROVAL && order.TEXT_APPROVAL_LINK?.length;

    if (orderRated) {
      setVisibleBanner("ORDER_RATED");
    } else if (orderFinished) {
      setVisibleBanner("RATE_ORDER");
    } else if (
      (publisherRejected || publisherNotResponding) &&
      order.COMMON_STATUS === "CUSTOMIZED"
    ) {
      if (publisherNotRespondingIndex > publisherRejectedIndex) {
        if (
          isDateAfterApril11_2024(order.FULFILLMENTS?.[0]?.CUSTOMIZED_AT + "")
        ) {
          setVisibleBanner("PUBLISHER_NOT_RESPONDING");
        }
      } else {
        setVisibleBanner("PUBLISHER_REJECTED");
      }
    } else if (textApproval) {
      setVisibleBanner("TEXT_APPROVAL");
    }
  }, [order, activities]);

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
        {!loading && order.IS_LINK_PACKAGE ? (
          <LinkPackageOrderModal
            show={customizeModalVisible}
            order={order}
            onClose={toggleCustomizeOrderModal}
            onCustomizeComplete={handleCustomizeOrderComplete}
          />
        ) : order.IS_FORENLINK ? (
          <ForumlinksOrderModal
            show={customizeModalVisible}
            order={order}
            onClose={toggleCustomizeOrderModal}
            onCustomizeComplete={handleCustomizeOrderComplete}
          />
        ) : order.IS_COMMUNITY_MENTIONS ? (
          <CommunityMentionsOrderCustomizeModal
            // show={true}
            show={customizeModalVisible}
            order={order}
            onClose={toggleCustomizeOrderModal}
            onCustomizeComplete={handleCustomizeOrderComplete}
          />
        ) : (
          <CustomizeOrderModal
            show={customizeModalVisible}
            order={order}
            onClose={toggleCustomizeOrderModal}
            onCustomizeComplete={handleCustomizeOrderComplete}
          />
        )}

        <CancelOrderModalClient
          order={order}
          apiProps={{ cancellationReason }}
          onCancelled={handleCancelled}
          open={cancelModalVisible}
          onCancel={toggleCancelOrderModal}
        />

        <div className="text-content grid gap-5 grid-cols-3">
          <div className="col-span-2 bg-white rounded-lg">
            <div className="h-20 px-8 text-content text-22 font-semibold flex items-center">
              <div className="flex gap-1 items-center">
                <span>{getProductName(order)}</span>
                <div className="mt-1">
                  <Show IF={!!order?.PR_PRODUCT?.HOMEPAGE_FEATURED}>
                    <Badges badge="PR_HOMEPAGE_FEATURED" />
                  </Show>
                </div>
              </div>
              {order.ALTERNATIVE_SELECTED && (
                <>
                  <span className="px-1.5 text-[#D9D9D9]">
                    ({order.ALTERNATIVE_SELECTED_FOR})
                  </span>
                  <span className="font-normal"> - #{order.ID}</span>
                </>
              )}
            </div>

            <div className="border-b border-secondary"></div>

            <CustomTabs tabBarStyle={{ padding: "0 32px", height: 70 }}>
              {!order.IS_LINK_PACKAGE &&
              !order.IS_FORENLINK &&
              !order.IS_COMMUNITY_MENTIONS ? (
                <Tabs.TabPane key="1" tab={t("Overview")}>
                  <div>
                    {/* Leave a review */}
                    {visibleBanner === "RATE_ORDER" && (
                      <div className="px-8 pb-4 pt-4">
                        <div className="border border-[#FEC84B] rounded-lg px-4 pb-4 flex gap-4">
                          <div className="mt-5">
                            <FeaturedIcon />
                          </div>
                          <div className="flex-1">
                            <Formik
                              initialValues={{
                                REVIEW: "",
                                RATING: "",
                              }}
                              validationSchema={OrderFeedbackSchema}
                              onSubmit={handleSubmit}
                            >
                              {({ isSubmitting, values, setFieldValue }) => (
                                <Form>
                                  <div className="mt-5">
                                    <div className="mb-1.5 block">
                                      <label
                                        htmlFor="ARTICLE_HEADLINE"
                                        className="text-[15px] leading-20 text-gray-700 font-semibold"
                                      >
                                        {t("Leave a review")}
                                      </label>
                                      <p className="mt-2">
                                        {t(
                                          "How satisfied are you with the order?"
                                        )}
                                      </p>
                                    </div>

                                    <div className="mt-3">
                                      <Ratings
                                        editMode
                                        rating={parseInt(values.RATING)}
                                        starClasses="w-[23px] h-[23px]"
                                        onChange={(newRating) => {
                                          setFieldValue("RATING", newRating);
                                        }}
                                      />
                                    </div>

                                    <Field
                                      type="hidden"
                                      name="RATING"
                                      value={parseInt(values.RATING)}
                                    />

                                    <ErrorMessage
                                      render={(m) => (
                                        <div className="text-14 p-1 text-red-500">
                                          {t(m)}
                                        </div>
                                      )}
                                      name="RATING"
                                      component="div"
                                      className="text-xs p-1 mt-2 text-red-500"
                                    />
                                  </div>

                                  <div className="relative mt-5">
                                    <div className="relative">
                                      <Field
                                        as="textarea"
                                        rows={3}
                                        id="REVIEW"
                                        name="REVIEW"
                                        placeholder={t(
                                          "Let us know how satisfied you were with your order here."
                                        )}
                                        className="min-h-11 px-4 w-full rounded-lg border border-secondary text-[15px] text-gray-500 focus:border-gray-500 shadow-[0_1px_1px_0px_rgba(16,24,40,0.1)]"
                                      />
                                      <div className="flex justify-end items-center gap-5 absolute bottom-3 right-2">
                                        {/* <FaceSmileIcon /> */}
                                        {/* <DotsHorizontalIcon className="w-5" /> */}
                                        <FormButton
                                          type="submit"
                                          className="text-[15px] px-4 min-h-10 h-10 bg-[#F5F8FA] font-semibold rounded-md text-[#354252] hover:opacity-70"
                                          loading={isSubmitting}
                                          disabled={isSubmitting}
                                        >
                                          {t("Send")}
                                        </FormButton>
                                      </div>
                                    </div>
                                    <ErrorMessage
                                      render={(m) => (
                                        <div className="text-14 p-1 text-red-500">
                                          {t(m)}
                                        </div>
                                      )}
                                      name="REVIEW"
                                      component="div"
                                      className="text-14 p-1 text-red-500"
                                    />
                                  </div>

                                  <p className="text-[#DC6803] font-semibold">
                                    {t(
                                      "Your opinion is important to us and helps us to continuously improve our service."
                                    )}
                                  </p>
                                </Form>
                              )}
                            </Formik>
                          </div>
                        </div>
                      </div>
                    )}
                    {/* Leave a review end */}

                    {/* Review feedback */}
                    {visibleBanner === "ORDER_RATED" && (
                      <div className="px-8 pb-4 pt-4">
                        <div className="border border-[#6CE9A6] rounded-lg px-4 pb-4 flex gap-4">
                          <div className="mt-5">
                            <FeaturedIconCorrect />
                          </div>
                          <div className="flex-1">
                            <div className="mt-5">
                              <p className="text-[15px] leading-20 text-gray-700 font-semibold">
                                {t(
                                  "Thank you very much for your review! It's great that you took the time to provide feedback."
                                )}
                              </p>

                              <p className="text-[#369F17] font-semibold mt-3">
                                {t(
                                  "If you have any more suggestions or questions, don't hesitate to contact us"
                                )}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    {/* Review feedback end */}

                    {visibleBanner === "PUBLISHER_NOT_RESPONDING" && (
                      <OrderPublisherIssue
                        type="PUBLISHER_NOT_RESPONDING"
                        order={order}
                        onAction={handleApprove}
                        onCancel={handleCancel}
                        expand={expandBanner}
                      />
                    )}

                    {visibleBanner === "PUBLISHER_REJECTED" && (
                      <OrderPublisherIssue
                        type="PUBLISHER_REJECTED"
                        order={order}
                        onAction={handleApprove}
                        onCancel={handleCancel}
                        expand={expandBanner}
                      />
                    )}

                    {visibleBanner === "TEXT_APPROVAL" && (
                      <OrderTextApproval
                        order={order}
                        onApprove={handleApprove}
                        expand={expandBanner}
                      />
                    )}

                    <div className="px-8 pb-8 pt-4">
                      <Show IF={order.COMMON_STATUS === "CANCELLED"}>
                        <OrderCancelReason
                          cancelReason={order?.CANCEL_REASON ?? null}
                          cancelMessage={order?.CANCEL_MESSAGE ?? null}
                        />
                      </Show>

                      <div className="border border-[#EEF0F3] rounded-lg mt-5">
                        <div className="text-content p-8">
                          <div className="mb-5 text-16 font-semibold">
                            {t("Delivery")}
                          </div>

                          <CopyContentBox
                            copyBtn
                            label={t("Backlink")}
                            value={
                              order.FULFILLMENTS?.[0]?.ORDER_BACKLINK as string
                            }
                          />
                        </div>

                        <div className="border-b border-secondary"></div>

                        <div className="p-8">
                          <div className="mb-3.5 text-16 text-content font-semibold">
                            {t("Information")}
                          </div>

                          {order.COMMON_STATUS === "PLACED" ? (
                            <div className="text-14">
                              {t.rich("please customize your order now", {
                                link: (chunks) => (
                                  <span
                                    className="font-semibold text-[#B54708] hover:opacity-70 cursor-pointer"
                                    onClick={toggleCustomizeOrderModal}
                                  >
                                    {chunks}
                                  </span>
                                ),
                              })}
                            </div>
                          ) : (
                            <div className="grid gap-3.5">
                              <CopyContentBox
                                copyBtn
                                label={t("Project")}
                                value={
                                  order.FULFILLMENTS?.[0]?.PROJECT as string
                                }
                              />
                              <CopyContentBox
                                copyBtn
                                label={t("Target URL")}
                                value={
                                  order.FULFILLMENTS?.[0]?.TARGET_LINK as string
                                }
                              />
                              <CopyContentBox
                                copyBtn
                                label={t("Anchor")}
                                value={
                                  order.FULFILLMENTS?.[0]?.ANCHOR_TEXT as string
                                }
                              />
                              <CopyContentBox
                                copyBtn
                                label={t("Topic")}
                                value={
                                  order.FULFILLMENTS?.[0]
                                    ?.ARTICLE_HEADLINE as string
                                }
                              />
                              <CopyContentBox
                                label={t("Publishing Date")}
                                value={
                                  order.FULFILLMENTS?.[0]?.DUE_ON === "today"
                                    ? "As soon as possible"
                                    : order.FULFILLMENTS?.[0]?.DUE_ON
                                }
                              />
                              {order.FULFILLMENTS?.[0]?.FILES?.length ? (
                                <CopyContentBox
                                  label={t("Uploaded Content")}
                                  value={
                                    <Link
                                      target="_blank"
                                      href={`/api/v2/orders/download-uploads?order_id=${order.ID}&customer_id=${customer.ID}`}
                                      className="text-14 text-primary font-semibold"
                                    >
                                      Download
                                    </Link>
                                  }
                                />
                              ) : (
                                <></>
                              )}
                              <CopyContentBox
                                large
                                label={t("Notes")}
                                value={
                                  order.FULFILLMENTS?.[0]
                                    ?.ADDITIONAL_INFORMATION as string
                                }
                              />
                            </div>
                          )}
                        </div>

                        <div className="border-b border-secondary"></div>

                        <div className="text-content p-[32px]">
                          <div className="mb-[20px] text-16 font-semibold">
                            {t("Content")}
                          </div>

                          <div className="grid gap-[16px]">
                            <div className="h-[40px] rounded-[8px] border border-[#EEF0F3] flex items-center">
                              <div className="px-[12px] h-full min-w-[170px] w-[170px] border-r border-[#EEF0F3] text-14 text-content font-semibold flex items-center">
                                Text
                              </div>
                              <div className="pl-[12px] pr-[6px] h-full w-full text-14 text-content flex items-center justify-between">
                                <span>
                                  {!order.EXTENDED_CONTENT
                                    ? t(
                                        "Upload (no fees) / 700 words (no fees)"
                                      )
                                    : t("1.400 words (50€ extra)")}
                                </span>
                              </div>
                            </div>
                            <div className="h-[40px] rounded-[8px] border border-[#EEF0F3] flex items-center">
                              <div className="px-[12px] h-full min-w-[170px] w-[170px] border-r border-[#EEF0F3] text-14 text-content font-semibold flex items-center">
                                {t("Text Approval")}
                              </div>
                              <div className="pl-[12px] pr-[6px] h-full w-full text-14 text-content flex items-center justify-between">
                                <span>
                                  {!order.TEXT_APPROVAL
                                    ? t("No")
                                    : t("Yes (€50 extra)")}
                                </span>
                              </div>
                            </div>
                            <div className="h-[40px] rounded-[8px] border border-[#EEF0F3] flex items-center">
                              <div className="px-[12px] h-full min-w-[170px] w-[170px] border-r border-[#EEF0F3] text-14 text-content font-semibold flex items-center">
                                {t("Explicit Content")}
                              </div>
                              <div className="pl-[12px] pr-[6px] h-full w-full text-14 text-content flex items-center justify-between">
                                <span>
                                  {!order.EXPLICIT_CONTENT ? t("No") : t("Yes")}
                                </span>
                              </div>
                            </div>
                            <div className="h-[40px] rounded-[8px] border border-[#EEF0F3] flex items-center">
                              <div className="px-[12px] h-full min-w-[170px] w-[170px] border-r border-[#EEF0F3] text-14 text-content font-semibold flex items-center">
                                {t("Digital PR")}
                              </div>
                              <div className="pl-[12px] pr-[6px] h-full w-full text-14 text-content flex items-center gap-2">
                                <span>
                                  {!!order.PR_PRODUCT_ID ? t("Yes") : t("No")}
                                </span>
                                <span>
                                  {!!order?.PR_IMPRESSIONS && (
                                    <>
                                      (
                                      {order?.PR_IMPRESSIONS == 100
                                        ? "1"
                                        : order?.PR_IMPRESSIONS == 35
                                          ? "0.35"
                                          : "0.7"}{" "}
                                      {t("Mio. impressions")})
                                    </>
                                  )}
                                </span>
                              </div>
                            </div>
                            <div
                              hidden={!!!order.LINK_TYPE}
                              className="h-[40px] rounded-[8px] border border-[#EEF0F3] flex items-center"
                            >
                              <div className="px-[12px] h-full min-w-[170px] w-[170px] border-r border-[#EEF0F3] text-14 text-content font-semibold flex items-center">
                                {t("Link Type")}
                              </div>
                              <div className="pl-[12px] pr-[6px] h-full w-full text-14 text-content flex items-center gap-2">
                                <span>
                                  {order.LINK_TYPE?.toLowerCase() ?? " -"}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Tabs.TabPane>
              ) : (
                <Tabs.TabPane key="1" tab={t("Overview")}>
                  <div>
                    <div className="px-[32px] pb-[32px] pt-[16px]">
                      <div className="border border-[#EEF0F3] rounded-[8px]">
                        <div className="border-b border-secondary"></div>

                        <div className="p-[32px]">
                          <div className="mb-[14px] text-16 text-content font-semibold">
                            {t("Information")}
                          </div>

                          <CustomCollapse ghost>
                            {order.FULFILLMENTS.map((item, index) => (
                              <Collapse.Panel
                                showArrow={false}
                                key={item.FULFILLMENT_ID}
                                header={
                                  <div className="w-full flex gap-[10px]">
                                    <Button
                                      className="h-[40px] min-w-[40px] collapse-btn"
                                      icon={
                                        <ChevronUpIcon className="h-[20px] w-[20px] text-content stroke-[1.5px]" />
                                      }
                                    />
                                    <CopyContentBox
                                      copyBtn
                                      label={`${index + 1}. ${
                                        order.IS_LINK_PACKAGE
                                          ? "Backlink"
                                          : order.IS_COMMUNITY_MENTIONS
                                            ? "Comm. Mentions"
                                            : "Forumlink"
                                      }`}
                                      value={item.ORDER_BACKLINK}
                                    />
                                  </div>
                                }
                              >
                                <div className="grid gap-[15px] pl-[50px]">
                                  <CopyContentBox
                                    copyBtn
                                    label={t("Target URL")}
                                    value={item.TARGET_LINK}
                                  />
                                  <CopyContentBox
                                    copyBtn
                                    label={
                                      order?.IS_COMMUNITY_MENTIONS
                                        ? t("Brand name")
                                        : t("Anchor")
                                    }
                                    value={item.ANCHOR_TEXT}
                                  />

                                  <Show IF={order.IS_COMMUNITY_MENTIONS}>
                                    <>
                                      <CopyContentBox
                                        copyBtn
                                        label={t("USPs / Key Messages")}
                                        value={item.KEY_MESSAGES}
                                      />

                                      {/* <CopyContentBox
                                        copyBtn
                                        label={t("Topic")}
                                        value={item.ARTICLE_HEADLINE}
                                      /> */}
                                    </>
                                  </Show>

                                  <Show
                                    IF={
                                      !order.IS_COMMUNITY_MENTIONS &&
                                      !order.IS_FORENLINK
                                    }
                                  >
                                    <CopyContentBox
                                      label={t("Notes")}
                                      value={item.ADDITIONAL_INFORMATION}
                                    />
                                  </Show>

                                  {/* {!order.IS_FORENLINK &&
                                    !order.IS_COMMUNITY_MENTIONS && (
                                      <CopyContentBox
                                        label={t("Notes")}
                                        value={item.ADDITIONAL_INFORMATION}
                                      />
                                    )} */}
                                </div>
                              </Collapse.Panel>
                            ))}
                          </CustomCollapse>
                        </div>
                      </div>
                    </div>
                  </div>
                </Tabs.TabPane>
              )}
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
                      order.SESSION_ID?.length &&
                      order.COMMON_STATUS != "CANCELLED"
                        ? false
                        : undefined
                    }
                  >
                    <Button
                      block
                      size="large"
                      type="link"
                      disabled={
                        !order.SESSION_ID?.length ||
                        order.COMMON_STATUS == "CANCELLED"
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
                {order?.FULFILLMENTS?.[0]?.PROJECT && (
                  <div className="h-[44px] border-b border-[#EEF0F3] flex justify-between items-center">
                    <span className="text-14">{t("Project")}</span>
                    <Link
                      href={"https://" + order?.FULFILLMENTS?.[0]?.PROJECT}
                      className="text-14 text-primary font-semibold"
                    >
                      {order?.FULFILLMENTS?.[0]?.PROJECT ?? "-"}
                    </Link>
                  </div>
                )}
                <div className="min-h-[44px] my-[10px] flex justify-between items-center">
                  <span className="text-14">{t("Price")}</span>
                  <span className="text-24 font-bold">
                    {addCurrency(
                      formatNumber(
                        Number(order?.PRICE) + Number(order?.EXTRAS_PRICE),
                        lang,
                        true
                      ),
                      lang
                    )}
                  </span>
                </div>

                {order.COMMON_STATUS === "PLACED" && (
                  <Button
                    block
                    size="large"
                    type="text"
                    $color="#FFFAEB"
                    className="mt-[16px] text-[#B54708] font-semibold border-[#FEDF89] hover:opacity-[0.5!important]"
                    onClick={() => {
                      // If it is a PR Product then redirect to google form
                      if (!!order?.PR_PRODUCT_ID) {
                        lang === "de"
                          ? window.open(
                              "https://docs.google.com/forms/d/1V-5DmIt36Z270IkCx33hwDYTFq-nqt966FQaUQPZAdg",
                              "_blank"
                            )
                          : window.open(
                              "https://docs.google.com/forms/d/1XpTmnhr3UQqYWWaecEYFl9eu4D522JU6AQmxN-2KyRU",
                              "_blank"
                            );
                      } else {
                        toggleCustomizeOrderModal();
                      }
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

              {!order.IS_FORENLINK &&
              !order.IS_LINK_PACKAGE &&
              activities.findIndex((a) => a.ACTIVITY_TYPE === "ORDER_PLACED") >
                -1 ? (
                <div className="text-content p-[24px] pb-0 text-14 leading-24">
                  <OrderStatusActivity
                    order={order}
                    activities={activities}
                    onPersonalize={toggleCustomizeOrderModal}
                    onAction={handleStatusAction}
                    isPrProduct={!!order?.PR_PRODUCT_ID}
                  />
                </div>
              ) : (
                <div className="text-content p-[24px] pb-0 text-14 leading-24">
                  <CustomSteps
                    direction="vertical"
                    current={getCustomStepsCurrent()}
                    progressDot={customDot}
                    items={getCustomStepsItems()}
                  />
                </div>
              )}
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

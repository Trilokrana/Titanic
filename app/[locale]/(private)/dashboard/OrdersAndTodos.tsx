"use client";

import { SearchOutlined, CaretDownOutlined } from "@ant-design/icons";
import styled from "styled-components";
import {
  ArrowRightIcon,
  FaceSmileIcon,
  PlusCircleIcon,
} from "@/components/Icons";
import { Tooltip, Input, Dropdown, Spin } from "antd";
import Button from "@/components/Customized/Button";
import {
  ArrowUpRightSvg,
  InProgressIcon,
  WarningIcon,
  ErrorIcon,
} from "./icons";
import { Fragment, useEffect, useState } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import Axios from "@/utils/axios";
import moment from "moment";
import {
  extractAcronymsFromURL,
  getProductName,
  howLongAgo,
} from "@/utils/functions";
import Favicon from "@/components/Customized/Favicon";
import Show from "@/components/Others/Show";
import Link from "next/link";
import { ActivityConfigs } from "@/data/activities";
import { IActivityLog } from "@/types/order";
import clsx from "clsx";
import { useRouter } from "@/i18n/routing";
import { useTranslations } from "next-intl";

interface IACTIVITIES {
  ACTIVITY_TYPE: string;
  ACTIVITY_STATUS: string;
}

interface IOrder {
  ID: string;
  PRODUCT: string | null;
  CREATED_AT: string;
  COMMON_STATUS: string;
  IS_FORENLINK: boolean;
  IS_LINK_PACKAGE: boolean;
  IS_COMMUNITY_MENTIONS: boolean;
  IS_BRAND_MENTIONS: boolean;
  OT_PRODUCT_NAME: string | null;
  TEXT_APPROVAL: boolean;
  ACTIVITIES: IACTIVITIES[];
}

interface ITodo {
  ID: string;
  CREATED_AT: Date;
  ACTIVITY_TYPE: string;
  ORDER_ID: string;
  ACTIVITY_STATUS: string;
  SEEN: boolean;
  ACTIVITY_REASON: string | null;
  PRODUCT: string;
}

const statusColors: any = {
  COMPLETED: "#369F17",
  IN_PROGRESS: "#198CFF",
  ACTION_REQUIRED: "#F08700",
  PENDING: "#98A2B3",
};

const PRODUCTS = [
  {
    title: "Backlinks",
    link: "/backlinks",
  },
  {
    title: "Advertorial",
    link: "/advertorial",
  },
  {
    title: "Press Releases",
    link: "/press-release",
  },
  {
    title: "Link Packages",
    link: "/link-packages",
  },
  {
    title: "Forumlinks",
    link: "/forumlinks",
  },

  {
    title: "Managed Linkbuilding",
    link: "/managed-linkbuilding",
  },
];

const StyledTooltip = styled(Tooltip)`
  & .ant-tooltip-inner {
    font-family: "Euclid Circular A, sans-serif" !important;
    font-weight: 300 !important;
    font-size: 12px !important;
    line-height: 18px !important;
    letter-spacing: 0% !important;
    color: #ffffff !important;
    background-color: #2b456b !important;
    padding: 6px 8px !important;
    border-radius: 8px !important;
    width: max-content !important;
    max-width: 220px !important;
    white-space: normal !important;
    word-break: break-word !important;
    text-align: center !important;
    box-shadow:
      0px 4px 6px -2px rgba(16, 24, 40, 0.03),
      0px 12px 16px -4px rgba(16, 24, 40, 0.08) !important;
  }
`;

/**
 * Todos dropdown in the Todos header
 */

const ProductLogo = ({
  order,
  isActive = false,
}: {
  order: IOrder;
  isActive?: boolean;
}) => {
  return (
    <div className="relative h-10 w-10 shrink-0">
      <div
        className={clsx(
          "flex h-full w-full items-center justify-center rounded-full bg-[#F5F8FA]",
          {
            "bg-[#FFFFFF]": isActive,
          }
        )}
      >
        <Favicon
          target={order.PRODUCT ?? `linkbroker.de`}
          className={clsx("h-[22px] w-[22px]", {
            "rounded-full": order.PRODUCT === null,
          })}
        />
      </div>
    </div>
  );
};

const OrderProgress = ({ activeOrder }: { activeOrder: IOrder }) => {
  const isPackage =
    activeOrder.IS_LINK_PACKAGE ||
    activeOrder.IS_FORENLINK ||
    activeOrder.IS_COMMUNITY_MENTIONS ||
    activeOrder.IS_BRAND_MENTIONS;

  const PRODUCT_STEPS =
    activeOrder.COMMON_STATUS === "CANCELLED"
      ? ["PLACED", "CANCELLED"]
      : activeOrder.TEXT_APPROVAL
        ? [
            "PLACED",
            "CUSTOMIZED",
            "CONTACTING_PUBLISHER",
            "PROCEEDING",
            "PUBLISHED",
            "FINISHED",
          ]
        : [
            "PLACED",
            "CUSTOMIZED",
            "CONTACTING_PUBLISHER",
            "PROCEEDING",
            "PUBLISHED",
            "FINISHED",
          ];

  const PACKAGE_STEPS =
    activeOrder.COMMON_STATUS === "CANCELLED"
      ? ["PLACED", "CANCELLED"]
      : [
          "PLACED",
          "CUSTOMIZED",
          "CONTACTING_PUBLISHER",
          "PROCEEDING",
          "PUBLISHED",
          "FINISHED",
        ];

  const currentStep = activeOrder.COMMON_STATUS;
  let lastStep: string | null = null;
  let nextStep: string | null = null;

  if (isPackage) {
    lastStep = PACKAGE_STEPS[PACKAGE_STEPS.indexOf(currentStep) - 1] ?? null;
    nextStep = PACKAGE_STEPS[PACKAGE_STEPS.indexOf(currentStep) + 1] ?? null;
  } else {
    lastStep = PRODUCT_STEPS[PRODUCT_STEPS.indexOf(currentStep) - 1] ?? null;
    nextStep = PRODUCT_STEPS[PRODUCT_STEPS.indexOf(currentStep) + 1] ?? null;
  }

  const stepLabels = [
    {
      label: "Last step",
      value: lastStep,
    },
    {
      label: "Current step",
      value: currentStep,
    },
    {
      label: "Next step",
      value: nextStep,
    },
  ];

  return (
    <div className="mt-6">
      <Show IF={!isPackage}>
        <>
          <div className="flex gap-2">
            {PRODUCT_STEPS.map((step, idx) => {
              const isActive = idx <= PRODUCT_STEPS.indexOf(currentStep);
              return (
                <StyledTooltip
                  key={idx}
                  title={step}
                  placement="top"
                  color="#2B456B"
                >
                  <div
                    className={`h-2 w-1/4 rounded-full cursor-pointer ${
                      isActive ? "bg-[#3E4FEA]" : "bg-[#EAECF0]"
                    }`}
                    style={{
                      boxShadow: isActive ? "0px 0px 4px 0px #3E4FEA" : "none",
                    }}
                  />
                </StyledTooltip>
              );
            })}
          </div>
          <div className="mt-6 grid grid-cols-3 gap-6">
            {stepLabels.map((s) => (
              <Fragment key={s.label}>
                <Show IF={!!s.value}>
                  <div>
                    <div className="inline-flex text-[14px] leading-6 text-[#ABABAB]">
                      {s.label}
                    </div>

                    <div className="text-[14px] leading-6 font-medium text-[#2B456B]">
                      {s.value}
                    </div>
                  </div>
                </Show>
              </Fragment>
            ))}
          </div>
        </>
      </Show>

      <Show IF={isPackage}>
        <>
          <div className="flex gap-2">
            {PACKAGE_STEPS.map((step, idx) => {
              const isActive =
                idx <= PACKAGE_STEPS.indexOf(activeOrder.COMMON_STATUS);
              return (
                <StyledTooltip
                  key={idx}
                  title={step}
                  placement="top"
                  color="#2B456B"
                >
                  <div
                    className={`h-2 w-1/4 rounded-full cursor-pointer ${
                      isActive ? "bg-[#3E4FEA]" : "bg-[#EAECF0]"
                    }`}
                    style={{
                      boxShadow: isActive ? "0px 0px 4px 0px #3E4FEA" : "none",
                    }}
                  />
                </StyledTooltip>
              );
            })}
          </div>
          <div className="mt-6 grid grid-cols-3 gap-6">
            {stepLabels.map((s) => (
              <Fragment key={s.label}>
                <Show IF={!!s.value}>
                  <div>
                    <div className="inline-flex text-[14px] leading-6 text-[#ABABAB]">
                      {s.label}
                    </div>

                    <div className="text-[14px] leading-6 font-medium text-[#2B456B]">
                      {s.value}
                    </div>
                  </div>
                </Show>
              </Fragment>
            ))}
          </div>
        </>
      </Show>
    </div>
  );
};

const StatusTag = ({
  order,
  commonStatus,
}: {
  order: IOrder | null | undefined;
  commonStatus: string | undefined;
}) => {
  let bgColor = "";
  let textColor = "";
  let text = null;
  let icon = null;
  switch (commonStatus) {
    case "PLACED":
      bgColor = "bg-[#FFFAEB]";
      textColor = "text-[#ED7300]";
      text = "Action Required";
      icon = <WarningIcon />;
      break;
    case "CUSTOMIZED":
      bgColor = "bg-[#D7F2FF]";
      textColor = "text-[#198CFF]";
      text = "In Progress";
      icon = <InProgressIcon />;
      break;
    case "PROCEEDING":
      bgColor = "bg-[#D7F2FF]";
      textColor = "text-[#198CFF]";
      text = "In Progress";
      icon = <InProgressIcon />;
      break;
    case "FINISHED":
      bgColor = "bg-[#ECFDF3]";
      textColor = "text-[#067647]";
      text = "Completed";
      icon = null;
      break;
    case "CANCELLED":
      bgColor = "bg-[#FEF3F2]";
      textColor = "text-[#B42318]";
      text = "Cancelled";
      icon = <ErrorIcon />;
      break;
    default:
      text = null;
  }
  console.log("status order", order, commonStatus);
  return (
    <Show IF={text !== null}>
      <>
        <Show IF={order?.COMMON_STATUS === "PLACED"}>
          <Link href={`/orders/${order?.ID}?customize=true`}>
            <button
              className={`flex cursor-pointer items-center gap-2 rounded-full ${bgColor} px-3 py-[5px] text-[14px] leading-6 font-medium ${textColor}`}
            >
              {icon}
              <span>{text}</span>
            </button>
          </Link>
        </Show>
        <Show IF={order?.COMMON_STATUS !== "PLACED"}>
          <div
            className={`flex items-center gap-2 rounded-full ${bgColor} px-3 py-[5px] text-[14px] leading-6 font-medium ${textColor}`}
          >
            {icon}
            <span>{text}</span>
          </div>
        </Show>
      </>
    </Show>
  );
};

const OrdersAndTodos = () => {
  const t = useTranslations("Dashboard_v2");
  const router = useRouter();
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [activeOrder, setActiveOrder] = useState<null | IOrder>(null);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  // Todos state
  const [todos, setTodos] = useState<ITodo[]>([]);
  const [loadingTodos, setLoadingTodos] = useState(false);

  const getConfigTitle = (activity: IActivityLog) => {
    let title = activity.ACTIVITY_TYPE + "_" + activity.ACTIVITY_STATUS;
    if (activity.ACTIVITY_REASON?.length) {
      title += "_" + activity.ACTIVITY_REASON;
    }
    return title;
  };

  const handleTodoClick = (todo: ITodo) => {
    Axios.post("/api/v2/customer/mark-activity-seen", {
      activityId: todo.ID,
    });
    router.push(`/orders/${todo.ORDER_ID}`);
  };

  const fetchOrders = async () => {
    try {
      setLoadingOrders(true);
      setOrders([]);
      const res = await Axios.get(
        `/api/v2/dashboard/get-dashboard-orders?search=${debouncedSearch}`
      );
      setOrders(res.data.orders);
      setActiveOrder(res.data.orders?.[0]);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoadingOrders(false);
    }
  };

  const fetchTodos = async () => {
    try {
      setLoadingTodos(true);
      setTodos([]);
      const res = await Axios.get(
        `/api/v2/dashboard/get-dashboard-todos?search=${debouncedSearch}`
      );
      setTodos(res.data.todos);
    } catch (error) {
      console.error("Error fetching todos:", error);
    } finally {
      setLoadingTodos(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [debouncedSearch]);

  return (
    <div className="grid grid-cols-3 !gap-x-[34px]">
      {/* ORDERS SECTION */}
      <div className="col-span-2 rounded-[20px] bg-white p-8 min-h-[600px] overflow-hidden">
        {/* ORDERS HEADER */}
        <div className="flex items-center justify-between">
          <div className="font-medium text-[24px] leading-[100%] text-[#2B456B]">
            {t("ORDERS")}
          </div>

          <div className="flex items-center gap-3">
            <Input
              prefix={
                <SearchOutlined className=" text-[#475467] text-[18px]" />
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("SEARCH_ORDER_PROJECT")}
              className="!w-[214px] !h-[42px] !rounded-[1000px] !bg-[#F5F8FA] !border-0"
              styles={{
                input: {
                  fontFamily: "Euclid Circular B, sans-serif",
                  fontWeight: 500,
                  fontSize: 16,
                  lineHeight: "20px",
                  letterSpacing: "0%",
                  background: "transparent",
                  color: "#2B456B",
                },
              }}
            />

            <Link href="/orders">
              <Button
                type="default"
                shape="circle"
                className="!w-[42px] !h-[42px] !bg-[#F5F8FA] !border-0 flex items-center justify-center"
                icon={<ArrowRightIcon className="w-5 stroke-[#2B456B]!" />}
              />
            </Link>
          </div>
        </div>

        {/* ORDERS LIST */}
        <Show IF={!loadingOrders && orders.length > 0}>
          <div className="space-y-[24px] mt-[24px]">
            {orders.map((order) => (
              <Fragment key={order.ID}>
                {/* ACTIVE ORDER */}
                <Show IF={activeOrder?.ID === order?.ID}>
                  <div className="mt-6 rounded-[16px] bg-[#F5F8FA] p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <ProductLogo order={order} isActive={true} />
                        <div>
                          <div className="font-medium text-[16px] leading-6 text-[#2B456B]">
                            {getProductName(activeOrder)}
                          </div>
                          <div className="text-[14px] leading-6 text-[#475467]">
                            Order #{activeOrder?.ID} · Date{" "}
                            {moment(order.CREATED_AT).format("DD.MM.YYYY")}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link href={`/orders/${activeOrder?.ID}`}>
                          <Button
                            type="default"
                            shape="circle"
                            className="!h-[34px] !w-[34px] !min-h-[34px] !min-w-[34px] !bg-white !border-0 flex items-center justify-center"
                            icon={
                              <ArrowRightIcon className="w-4 stroke-[#2B456B]!" />
                            }
                          />
                        </Link>

                        <StatusTag
                          order={activeOrder}
                          commonStatus={activeOrder?.COMMON_STATUS}
                        />
                      </div>
                    </div>

                    <OrderProgress activeOrder={activeOrder!} />
                  </div>
                </Show>
                {/* INACTIVE ORDERS */}
                <Show IF={activeOrder?.ID !== order?.ID}>
                  <div
                    key={order.ID}
                    onClick={() => setActiveOrder(order)}
                    className="flex items-center justify-between rounded-[12px] px-2 py-4 transition hover:bg-[#FAFBFC] cursor-pointer"
                  >
                    <div className="flex items-center gap-4">
                      <ProductLogo order={order} />

                      <div className="flex flex-col">
                        <div className="text-[14px] font-medium leading-6 text-[#2B456B]">
                          {getProductName(order)}
                        </div>
                        <div className="text-[14px] leading-6 text-[#475467]">
                          Order #{order.ID} · Date{" "}
                          {moment(order.CREATED_AT).format("DD.MM.YYYY")}
                        </div>
                      </div>
                    </div>

                    <StatusTag
                      order={order}
                      commonStatus={order.COMMON_STATUS}
                    />
                  </div>
                </Show>
              </Fragment>
            ))}
          </div>
        </Show>
        <Show IF={!loadingOrders && orders.length === 0}>
          <div
            className="h-[544px] flex flex-col gap-[20px] items-center justify-center bg-no-repeat bg-center bg-contain mt-[24px] rounded-[20px]"
            style={{
              backgroundImage:
                "linear-gradient(#F5F8FACC, #F5F8FACC), url(/assets/png/order_blur_2.png)",
            }}
          >
            <div className="text-center text-[#2B456B] text-[24px] font-medium leading-[120%]">
              {t("NO_ORDERS")} <br />
              {t("SEARCH_PURCHASE")}
            </div>
            <div className="flex gap-[12px] max-w-[490px] flex-wrap justify-center">
              {PRODUCTS.map((product, index) => (
                <Link key={index} href={product.link}>
                  <Button className="!rounded-[1000px] !px-6 !h-[42px] !bg-[#FFF] !border-0 !font-medium">
                    {product.title}
                  </Button>
                </Link>
              ))}
            </div>
          </div>
        </Show>
        <Show IF={loadingOrders}>
          <div className="flex justify-center items-center h-full">
            <Spin />
          </div>
        </Show>
      </div>

      {/* TODOS SECTION */}
      <div className="col-span-1 rounded-[20px] bg-white p-8 min-h-[600px]">
        {/* TODOS HEADER */}
        <div className="flex items-center justify-between">
          <div className="font-medium text-[24px] leading-[100%] text-[#2B456B]">
            Todos
          </div>
        </div>
        {/* TODOS LIST */}
        <Show IF={!loadingTodos && todos.length > 0}>
          <div className="mt-6 divide-y divide-[#EAECF0]">
            {todos.map((todo, i) => (
              <div
                key={i}
                className="py-6 cursor-pointer"
                onClick={() => handleTodoClick(todo)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex gap-4">
                    <div className="relative">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F8FA] text-[14px] leading-6 font-semibold text-[#2B456B]">
                        {extractAcronymsFromURL(todo.PRODUCT)}
                      </div>
                      {!todo.SEEN && (
                        <span className="absolute bottom-2 left-0 h-[10px] w-[10px] rounded-full bg-[#3E4FEA] ring-2 ring-white" />
                      )}
                    </div>

                    <div>
                      <div className="text-[16px] font-semibold leading-6 text-[#2B456B]">
                        {todo.PRODUCT}
                      </div>
                      <div className="text-[14px] leading-6 text-[#475467]">
                        {todo.ORDER_ID}
                      </div>
                    </div>
                  </div>

                  <span className="h-4 leading-4 text-[16px] text-[#667085]">
                    {howLongAgo(todo.CREATED_AT)}
                  </span>
                </div>

                <div className="mt-3 text-[14px] leading-6 text-[#2B456B]">
                  {/* @ts-ignore */}
                  <span>{ActivityConfigs?.[getConfigTitle(todo)]?.title}</span>
                  {": "}
                  <span
                    className={`inline-flex items-center gap-1 font-medium`}
                    style={{ color: statusColors[todo.ACTIVITY_STATUS] }}
                  >
                    {todo.ACTIVITY_STATUS}
                    <ArrowUpRightSvg />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Show>
        <Show IF={!loadingTodos && todos.length === 0}>
          <div className="py-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex gap-4">
                <div className="relative">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F8FA] text-[14px] leading-6 font-semibold text-[#2B456B]">
                    <FaceSmileIcon />
                  </div>
                  <span className="absolute bottom-2 left-0 h-[10px] w-[10px] rounded-full bg-[#3E4FEA] ring-2 ring-white" />
                </div>

                <div>
                  <div className="text-[16px] font-semibold leading-6 text-[#2B456B]">
                    You have no Todos yet.
                  </div>
                  <div className="text-[14px] leading-6 text-[#475467]">
                    Make your first purchase for activity
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 text-[14px] leading-6 text-[#2B456B] mb-4">
              <span>View our </span>
              <Link href="/backlinks">
                <span className={`inline-flex items-center gap-1 font-medium`}>
                  product portfolio
                  <ArrowUpRightSvg />
                </span>
              </Link>
            </div>

            <hr />
          </div>
        </Show>
        <Show IF={loadingTodos}>
          <div className="flex justify-center items-center h-full">
            <Spin />
          </div>
        </Show>
      </div>
    </div>
  );
};

export default OrdersAndTodos;

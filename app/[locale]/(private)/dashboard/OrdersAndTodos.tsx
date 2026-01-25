"use client";

import { SearchOutlined, CaretDownOutlined } from "@ant-design/icons";
import styled from "styled-components";
import { ArrowRightIcon } from "@/components/Icons";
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
import { getProductName } from "@/utils/functions";
import Favicon from "@/components/Customized/Favicon";
import Show from "@/components/Others/Show";
import Link from "next/link";
import { ActivitySteps } from "@/data/activities";

interface IACTIVITIES {
  ACTIVITY_TYPE: string;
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

/* Todo items shown in the right panel*/
const TODO_LIST = [
  {
    initials: "WH",
    name: "sportwetten-test.org",
    code: "LBO-ECK272",
    label: "Personalization:",
    status: "Completed",
    color: "text-[#079455]",
    time: "5min ago",
    isRead: false,
  },
  {
    initials: "MI",
    name: "immobilien-journal.de",
    code: "LBO-BEW786",
    label: "Text awaiting approval:",
    status: "Action required",
    color: "text-[#ED7300]",
    time: "5min ago",
    isRead: false,
  },
  {
    initials: "BD",
    name: "myworkout-magazin.ch",
    code: "LBO-NBX647",
    label: "Content creation:",
    status: "In progress",
    color: "text-[#2563EB]",
    time: "3d ago",
    isRead: true,
  },
  {
    initials: "MT",
    name: "relax-experten.de",
    code: "LBO-ECK272",
    label: "Delivery:",
    status: "Completed",
    color: "text-[#079455]",
    time: "7w ago",
    isRead: true,
  },
];

/**
 * Todos dropdown in the Todos header
 */
function TodosDropdown() {
  const items = [
    { key: "latest", label: <span className="text-[#2B456B]">Latest</span> },
    { key: "popular", label: <span className="text-[#2B456B]">Popular</span> },
    {
      key: "trending",
      label: <span className="text-[#2B456B]">Trending</span>,
    },
  ];

  return (
    <Dropdown menu={{ items }} trigger={["click"]} placement="bottomRight">
      <Button
        type="default"
        className="!rounded-full !bg-[#F5F8FA] !px-3 !py-[5px] !h-auto !text-[16px] !leading-6 !font-medium !text-[#2B456B] flex items-center gap-2"
      >
        <CaretDownOutlined /> Show all
      </Button>
    </Dropdown>
  );
}

const ProductLogo = ({ order }: { order: IOrder }) => {
  return (
    <div className="relative h-10 w-10 shrink-0">
      {order.PRODUCT ? (
        <div className="flex h-full w-full items-center justify-center rounded-full bg-[#F5F8FA] font-semibold text-[#2B456B]">
          <Favicon
            target={order.PRODUCT}
            className="bg-[#F5F8FA] h-[22px] w-[22px]"
          />
        </div>
      ) : (
        <div className="flex h-full w-full items-center justify-center rounded-full bg-[#F5F8FA] font-semibold text-[#2B456B]">
          {order.OT_PRODUCT_NAME ? order.OT_PRODUCT_NAME[0]?.toUpperCase() : ""}
        </div>
      )}
    </div>
  );
};

const OrderProgress = ({ activeOrder }: { activeOrder: IOrder }) => {
  const isPackage =
    activeOrder.IS_LINK_PACKAGE ||
    activeOrder.IS_FORENLINK ||
    activeOrder.IS_COMMUNITY_MENTIONS ||
    activeOrder.IS_BRAND_MENTIONS;

  const lastActivity =
    activeOrder.ACTIVITIES[activeOrder.ACTIVITIES.length - 1];

  const PRODUCT_STEPS = activeOrder.TEXT_APPROVAL
    ? ActivitySteps.TEXT_APPROVAL
    : ActivitySteps.NORMAL;

  let PACKAGE_STEPS: string[] = [];

  if (activeOrder.COMMON_STATUS === "CANCELLED") {
    PACKAGE_STEPS = ["PLACED", "CANCELLED"];
  } else {
    PACKAGE_STEPS = [
      "PLACED",
      "CUSTOMIZED",
      "CONTACTING_PUBLISHER",
      "PROCEEDING",
      "PUBLISHED",
      "FINISHED",
    ];
  }

  let currentStep: string | null = null;
  let lastStep: string | null = null;
  let nextStep: string | null = null;

  if (isPackage) {
    currentStep = activeOrder.COMMON_STATUS;
    lastStep = PACKAGE_STEPS[PACKAGE_STEPS.indexOf(currentStep) - 1] ?? null;
    nextStep = PACKAGE_STEPS[PACKAGE_STEPS.indexOf(currentStep) + 1] ?? null;
  } else {
    currentStep = lastActivity?.ACTIVITY_TYPE ?? null;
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
              const isActive = idx <= activeOrder!.ACTIVITIES.length;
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

const StatusTag = ({ commonStatus }: { commonStatus: string | undefined }) => {
  let bgColor = "";
  let textColor = "";
  let text = null;
  let icon = null;
  switch (commonStatus) {
    case "PLACED":
      bgColor = "bg-[#FFFAEB]";
      textColor = "text-[#B54708]";
      text = "Action Required";
      icon = <WarningIcon />;
      break;
    case "CUSTOMIZED":
      bgColor = "bg-[#F0F9FF]";
      textColor = "text-[#026AA2]";
      text = "In Progress";
      icon = <InProgressIcon />;
      break;
    case "PROCEEDING":
      bgColor = "bg-[#F0F9FF]";
      textColor = "text-[#026AA2]";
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
  return (
    <Show IF={text !== null}>
      <div
        className={`flex items-center gap-2 rounded-full ${bgColor} px-3 py-[5px] text-[14px] leading-6 font-medium ${textColor}`}
      >
        {icon}
        <span>{text}</span>
      </div>
    </Show>
  );
};

const OrdersAndTodos = () => {
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [activeOrder, setActiveOrder] = useState<null | IOrder>(null);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const fetchOrders = async () => {
    try {
      setLoadingOrders(true);
      setOrders([]);
      const res = await Axios.get(
        `/api/v2/dashboard/get-dashboard-orders?search=${debouncedSearch}`
      );
      console.log(res.data.orders);
      setOrders(res.data.orders);
      setActiveOrder(res.data.orders?.[0]);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [debouncedSearch]);

  return (
    <div className="grid grid-cols-3 !gap-x-[34px]">
      {/* ORDERS SECTION */}
      <div className="col-span-2 rounded-[20px] bg-white p-8">
        {/* ORDERS HEADER */}
        <div className="flex items-center justify-between">
          <div className="font-medium text-[24px] leading-[100%] text-[#2B456B]">
            Orders
          </div>

          <div className="flex items-center gap-3">
            <Input
              prefix={
                <SearchOutlined className=" text-[#475467] text-[18px]" />
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order/project"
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
                        <ProductLogo order={order} />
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

                        <StatusTag commonStatus={activeOrder?.COMMON_STATUS} />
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

                    <StatusTag commonStatus={order.COMMON_STATUS} />
                  </div>
                </Show>
              </Fragment>
            ))}
          </div>
        </Show>
        <Show IF={!loadingOrders && orders.length === 0}>
          <div>No orders</div>
        </Show>
        <Show IF={loadingOrders}>
          <div className="flex justify-center items-center h-full">
            <Spin />
          </div>
        </Show>
      </div>

      {/* TODOS SECTION */}
      <div className="col-span-1 rounded-[20px] bg-white p-8">
        {/* TODOS HEADER */}
        <div className="flex items-center justify-between">
          <div className="font-medium text-[24px] leading-[100%] text-[#2B456B]">
            Todos
          </div>
          <TodosDropdown />
        </div>

        {/* TODOS LIST */}
        <div className="mt-6 divide-y divide-[#EAECF0]">
          {TODO_LIST.map((todo, i) => (
            <div key={i} className="py-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-4">
                  {/* TODO AVATAR */}
                  <div className="relative">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F8FA] text-[14px] leading-6 font-semibold text-[#2B456B]">
                      {todo.initials}
                    </div>

                    {/* TODO UNREAD INDICATOR */}
                    {!todo.isRead && (
                      <span className="absolute bottom-2 left-0 h-3 w-3 rounded-full bg-[#3E4FEA] ring-2 ring-white" />
                    )}
                  </div>

                  <div>
                    {/* TODO TITLE */}
                    <div className="text-[16px] font-semibold leading-6 text-[#2B456B]">
                      {todo.name}
                    </div>

                    {/* TODO CODE */}
                    <div className="text-[14px] leading-6 text-[#475467]">
                      {todo.code}
                    </div>
                  </div>
                </div>

                {/* TODO TIME */}
                <span className="h-4 leading-4 text-[16px] text-[#667085]">
                  {todo.time}
                </span>
              </div>

              {/* TODO STATUS LINE */}
              <div className="mt-3 text-[14px] leading-6 text-[#2B456B]">
                {todo.label}{" "}
                <span
                  className={`inline-flex items-center gap-1 font-medium ${todo.color}`}
                >
                  {todo.status}
                  <ArrowUpRightSvg />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OrdersAndTodos;

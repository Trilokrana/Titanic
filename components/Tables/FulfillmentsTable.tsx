import React from "react";
import { ChevronUpDownIcon, EnvelopeIcon } from "@heroicons/react/20/solid";
import {
  ArrowUturnLeftIcon,
  DocumentArrowUpIcon,
  ExclamationTriangleIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import {
  AlternativeIcon,
  CheckIcon2,
  ClockIcon,
  HourGlassIcon,
} from "@/components/Icons";
import { IFulfillment } from "@/types/order";
import moment from "moment";
import { Link } from "@/i18n/routing";
import copy from "copy-to-clipboard";
import { cn } from "@/utils/cn";
import { truncate } from "@/utils/functions";
import { Badge, Checkbox, message, Tooltip } from "antd";
import Show from "../Others/Show";
import IUProtected from "../Others/IUProtected";
import clsx from "clsx";
import Image from "next/image";
import { Table } from "@/components/Customized/Table";

const format = (amount: number) => {
  let str = Number(amount)?.toLocaleString("es-ES", {
    minimumFractionDigits: 2,
  });

  let arr = str.split(",");
  arr[0] = arr[0].toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  return arr.join(",");
};

interface FulfillmentsTableProps {
  selectedOrders: IFulfillment[];
  onSelectedOrdersChange: (val: IFulfillment[]) => void;
  orders: IFulfillment[];
  copyMode: boolean;
  bulkMode: boolean;
  onAction: (action: string, order: IFulfillment) => void;
  onSort: (col: string) => void;
  activeSortColumn: string;
  status:
    | "ALL"
    | "CUSTOMIZED"
    | "PROCEEDING"
    | "FINISHED"
    | "CANCELLED"
    | "NOT RESPONDING"
    | string;
}

export default function FulfillmentsTable({
  selectedOrders,
  onSelectedOrdersChange,
  onAction,
  status,
  orders,
  copyMode,
  bulkMode,
  onSort,
  activeSortColumn,
}: FulfillmentsTableProps) {
  const getCompletedInDays = (order: IFulfillment) => {
    if (!!!order.FULFILLED_AT) return "—";
    return (
      moment(order.FULFILLED_AT).diff(moment(order.CREATED_AT), "days") +
      " days"
    );
  };

  const getDaysLeft = (order: IFulfillment) => {
    if (order.STATUS === "FINISHED") {
      return getCompletedInDays(order);
    }

    let startDate: any = order.START_DATE;

    if (startDate === null) {
      if (order.IS_FORENLINK) {
        startDate = moment(order.CREATED_AT).add(10, "days").endOf("day");
      } else {
        startDate = moment(order.CREATED_AT).add(5, "days").endOf("day");
      }
    }

    return moment(startDate).endOf("day").diff(moment(), "days") + " days";
  };

  const getDaysLeftColor = (order: IFulfillment) => {
    if (order.DUE_ON !== "today") return "";

    if (order.STATUS === "FINISHED") {
      let daysLeft = +getCompletedInDays(order).replace(" days", "").trim();
      if (daysLeft > 7) {
        return "#7A271A";
      }
      return "";
    }

    let daysLeft = +getDaysLeft(order).replace(" days", "").trim();

    if (daysLeft < 0) {
      return "#000000";
    }
    if (daysLeft <= 0) {
      return "#7A271A";
    }
    if (daysLeft <= 1) {
      return "#B42318";
    }
    if (daysLeft <= 2) {
      return "#DC6803";
    }
    if (daysLeft <= 3) {
      return "#ffbd00";
    }

    return "";
  };

  const handleCopy = (label: string, value: string) => {
    if (!copyMode) return;

    copy(value);
    message.success(`Copied ${label}!`);
  };

  const handleSortClick = (col: string, allowSort: boolean) => {
    if (!allowSort) return;
    onSort(col);
  };

  const getColumns = () => {
    const columns: any[] = [];

    // Add checkbox column if bulkMode is enabled - EXACT SAME AS BEFORE
    if (bulkMode) {
      columns.push({
        title: "",
        key: "selection",
        width: 50,
        render: (_: any, order: IFulfillment) => (
          <Checkbox
            disabled={order.STATUS === "FINISHED"}
            checked={
              selectedOrders?.findIndex(
                (i) => i.DETAIL_ID === order.DETAIL_ID
              ) > -1
            }
            onChange={(e) => {
              if (
                selectedOrders?.findIndex(
                  (i) => i.DETAIL_ID === order.DETAIL_ID
                ) > -1
              ) {
                onSelectedOrdersChange(
                  selectedOrders?.filter((i) => i.DETAIL_ID !== order.DETAIL_ID)
                );
              } else {
                onSelectedOrdersChange([...selectedOrders, order]);
              }
            }}
          />
        ),
      });
    }

    // ID Column - EXACT SAME AS BEFORE
    columns.push({
      title: "ID",
      key: "ID",
      width: "20%",
      render: (_: any, order: IFulfillment) => (
        <div
          onClick={() => handleCopy("Order ID", order.ID)}
          className="whitespace-nowrap cursor-pointer"
        >
          <Show IF={!!order.PR_PRODUCT_ID}>
            <Badge
              color="blue"
              size="small"
              count={"DIGITAL PR"}
              offset={[-30, -10]}
            >
              {order.ID}{" "}
            </Badge>
          </Show>

          <Show IF={!!!order.PR_PRODUCT_ID}>
            <>
              {order.ID}{" "}
              {order.BACKLINKS_COUNT > 1
                ? `(${order.INDEX}/${order.BACKLINKS_COUNT})`
                : ""}
            </>
          </Show>
        </div>
      ),
    });

    // DATE Column - EXACT SAME AS BEFORE
    columns.push({
      title: "DATE",
      key: "DATE",
      width: "10%",
      render: (_: any, order: IFulfillment) => (
        <div
          onClick={() =>
            handleCopy(
              "Order Date",
              moment(order.CREATED_AT).format("DD.MM.YY")
            )
          }
          className="cursor-pointer"
        >
          {moment(order.CREATED_AT).format("DD.MM.YY")}
        </div>
      ),
    });

    // DAYS LEFT / COMPLETED IN Column - EXACT SAME AS BEFORE
    columns.push({
      title: status === "FINISHED" ? "COMPLETED IN" : "DAYS LEFT",
      key: status === "FINISHED" ? "COMPLETED_IN" : "DAYS_LEFT",
      width: "10%",
      sorter: status !== "FINISHED",
      render: (_: any, order: IFulfillment) => (
        <div
          onClick={() => handleCopy("Days Left", getDaysLeft(order))}
          className="cursor-pointer"
          style={{ color: getDaysLeftColor(order) }}
        >
          {getDaysLeft(order)}
        </div>
      ),
    });

    // PRODUCT Column - EXACT SAME AS BEFORE
    columns.push({
      title: "PRODUCT",
      key: "PRODUCT",
      width: "35%",
      render: (_: any, order: IFulfillment) => (
        <div
          onClick={() => handleCopy("Product", order.PRODUCT)}
          className="cursor-pointer"
        >
          {copyMode ||
          order.IS_LINK_PACKAGE ||
          order.IS_FORENLINK ||
          order.IS_COMMUNITY_MENTIONS ||
          order.IS_BRAND_MENTIONS ? (
            <span className="whitespace-nowrap">
              {order?.PRODUCT ?? order?.PACKAGE}
            </span>
          ) : (
            <Link
              href={`/admin/old_products?search=${order.PRODUCT}`}
              className="flex items-center whitespace-nowrap text-gray-700 "
            >
              {order.PRODUCT}
            </Link>
          )}
        </div>
      ),
    });

    // PRICE Column - EXACT SAME AS BEFORE
    columns.push({
      title: "PRICE",
      key: "PRICE",
      width: "15%",
      render: (_: any, order: IFulfillment) => (
        <div
          //   onClick={() => handleCopy("Price", format(+order.PRICE))}
          className="whitespace-nowrap cursor-pointer"
        >
          {format(
            order.IS_LINK_PACKAGE ||
              order.IS_FORENLINK ||
              order.IS_COMMUNITY_MENTIONS ||
              order.IS_BRAND_MENTIONS
              ? Math.round(+order.PRICE / order.BACKLINKS_COUNT)
              : +order.PRICE
          )}{" "}
          €
        </div>
      ),
    });

    // AAD PRICE Column - EXACT SAME AS BEFORE
    columns.push({
      title: "AAD PRICE",
      key: "AAD_PRICE",
      width: "15%",
      render: (_: any, order: IFulfillment) => (
        <div
          //   onClick={() => handleCopy("AAD Price", format(+order.AAD_PRICE))}
          className="whitespace-nowrap cursor-pointer"
        >
          {order.AAD_PRICE
            ? format(
                order.IS_LINK_PACKAGE ||
                  order.IS_FORENLINK ||
                  order.IS_COMMUNITY_MENTIONS ||
                  order.IS_BRAND_MENTIONS
                  ? Math.round(+order.AAD_PRICE / order.BACKLINKS_COUNT)
                  : +order.AAD_PRICE
              ) + " €"
            : "-"}
        </div>
      ),
    });

    // CUSTOMER Column - EXACT SAME AS BEFORE
    columns.push({
      title: "CUSTOMER",
      key: "CUSTOMER",
      width: "15%",
      render: (_: any, order: IFulfillment) => (
        <div
          onClick={() => handleCopy("Email", order.EMAIL ?? "")}
          className="cursor-pointer"
        >
          {copyMode ? (
            <span className="whitespace-nowrap">{order.EMAIL}</span>
          ) : (
            <Link
              href={`/admin/customers?search=${order.CUSTOMER_ID}`}
              className="flex items-center whitespace-nowrap text-gray-700 "
            >
              {truncate(order.EMAIL, 20)}
            </Link>
          )}
        </div>
      ),
    });

    // DUE ON Column - EXACT SAME AS BEFORE
    columns.push({
      title: "DUE ON",
      key: "DUE_ON",
      width: "5%",
      render: (_: any, order: IFulfillment) => (
        <div
          onClick={() => handleCopy("DUE ON", order.DUE_ON)}
          className="whitespace-nowrap cursor-pointer"
        >
          {order.DUE_ON === "today"
            ? "Sofort"
            : order.DUE_ON?.replace(".20", ".")}
        </div>
      ),
    });

    // STATUS Column - EXACT SAME AS BEFORE
    columns.push({
      title: "STATUS",
      key: "STATUS",
      width: "20%",
      render: (_: any, order: IFulfillment) => (
        <div className="flex gap-x-[10px]">
          {/* === ACTION BUTTONS === */}
          <IUProtected permissions={["FULFILLMENTS-ALL-manage"]}>
            <>
              {status === "NOT RESPONDING" && (
                <>
                  <Tooltip title="Suggest an alternative to the client">
                    <button
                      onClick={() =>
                        onAction(
                          "SEND_NOT_RESPONDING_MAIL_WITH_ALTERNATIVE",
                          order
                        )
                      }
                      className="min-w-[40px] w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-[#1A2742] text-white!"
                    >
                      <AlternativeIcon className="h-6 w-6 stroke-white" />
                    </button>
                  </Tooltip>

                  <Tooltip title="7 days no action, send notification email">
                    <button
                      onClick={() =>
                        onAction("SEND_NOT_RESPONDING_MAIL", order)
                      }
                      className="min-w-[40px] w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-[#1A2742] text-white!"
                    >
                      <EnvelopeIcon className="h-6 w-6" />
                    </button>
                  </Tooltip>
                </>
              )}

              {order.STATUS === "CUSTOMIZED" && (
                <>
                  <Tooltip title="Cancel Order">
                    <button
                      onClick={() => onAction("CANCEL", order)}
                      className="min-w-[40px] w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-[#1A2742] text-white!"
                    >
                      <XCircleIcon className="h-6 w-6" />
                    </button>
                  </Tooltip>

                  {order.TEXT_APPROVAL && !order.TEXT_APPROVED ? (
                    <Tooltip title="Approve content">
                      <button
                        onClick={() => {
                          if (order.TEXT_APPROVAL_LINK?.length)
                            return message.info("Content already sent!");
                          onAction("APPROVE_CONTENT", order);
                        }}
                        className={clsx(
                          "min-w-[40px] w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-primary text-content",
                          {
                            "opacity-60": order.TEXT_APPROVAL_LINK?.length,
                          }
                        )}
                      >
                        <DocumentArrowUpIcon className="h-6 w-6 stroke-white" />
                      </button>
                    </Tooltip>
                  ) : (
                    <Tooltip title="Process Order">
                      <button
                        onClick={() => onAction("PROCEED", order)}
                        className="min-w-[40px] w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-primary text-content"
                      >
                        <HourGlassIcon className="h-5 w-5" />
                      </button>
                    </Tooltip>
                  )}
                </>
              )}

              {order.STATUS === "PLACED" && (
                <Tooltip title="Cancel Order">
                  <button
                    onClick={() => onAction("CANCEL", order)}
                    className="min-w-[40px] w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-secondary text-content"
                  >
                    <XCircleIcon className="h-6 w-6" />
                  </button>
                </Tooltip>
              )}

              {order.STATUS === "PROCEEDING" && (
                <>
                  <Tooltip title="Cancel Order">
                    <button
                      onClick={() => onAction("CANCEL", order)}
                      className="min-w-[40px] w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-[#1A2742] text-white!"
                    >
                      <XCircleIcon className="h-6 w-6" />
                    </button>
                  </Tooltip>

                  <Tooltip
                    title={
                      order.TEXT_APPROVAL && !order.TEXT_APPROVED
                        ? "Awaiting content approval!"
                        : "Finish Order"
                    }
                  >
                    <button
                      disabled={order.TEXT_APPROVAL && !order.TEXT_APPROVED}
                      onClick={() => onAction("FINISH", order)}
                      className={clsx(
                        "min-w-[40px] w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-[#4BC34B] text-content",
                        {
                          "opacity-60":
                            order.TEXT_APPROVAL && !order.TEXT_APPROVED,
                        }
                      )}
                    >
                      <CheckIcon2 className="h-5 w-5" />
                    </button>
                  </Tooltip>
                </>
              )}

              {order.STATUS === "FINISHED" && (
                <Tooltip title="Undo delivery">
                  <button
                    onClick={() => onAction("UNDO_DELIVERY", order)}
                    className="min-w-[40px] w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-red-400 text-white!"
                  >
                    <ArrowUturnLeftIcon className="h-6 w-6" />
                  </button>
                </Tooltip>
              )}
            </>
          </IUProtected>

          {/* === STATUS / DETAILS BUTTONS === */}
          <>
            {order.STATUS === "CUSTOMIZED" && (
              <Tooltip
                title={
                  !!order?.PR_PRODUCT_ID
                    ? "Digital PR Product (Customization data is in google form)"
                    : "View Customisation"
                }
              >
                <button
                  disabled={!!order?.PR_PRODUCT_ID}
                  onClick={() => onAction("DETAILS", order)}
                  className="w-full h-[40px] px-2 text-16 rounded-lg font-semibold flex justify-center items-center bg-[#C34B4B] text-white!"
                >
                  <ExclamationTriangleIcon className="h-[18px] w-[18px] mr-1.5" />
                  Customized!
                </button>
              </Tooltip>
            )}

            {order.STATUS === "PLACED" && (
              <Tooltip title="Waiting">
                <button className="w-full min-w-[230px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-secondary text-content">
                  <ClockIcon className="h-[18px] w-[18px] mr-1.5" />
                  Waiting
                </button>
              </Tooltip>
            )}

            {order.STATUS === "PROCEEDING" && (
              <button
                onClick={() => onAction("DETAILS", order)}
                className="w-full min-w-[180px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-primary text-white!"
              >
                <HourGlassIcon className="h-[18px] w-[18px] mr-1.5" />
                Proceeding
              </button>
            )}

            {order.STATUS === "CANCELLED" && (
              <button className="w-[280px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-[#1A2742] text-white!">
                <XCircleIcon className="h-6 w-6 mr-1.5" />
                Order Cancelled
              </button>
            )}

            {order.STATUS === "FINISHED" && (
              <button
                onClick={() => onAction("DETAILS", order)}
                className="w-full min-w-[230px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-[#4BC34B] text-white!"
              >
                <CheckIcon2 className="h-[18px] w-[18px] mr-1.5" />
                Order Finished
              </button>
            )}
          </>
        </div>
      ),
    });

    return columns;
  };

  const handleTableChange = (_pagination: any, _filters: any, sorter: any) => {
    if (sorter.field) {
      onSort(sorter.field);
    }
  };

  return (
    <div className="px-[15px]">
      <Table<IFulfillment>
        columns={getColumns()}
        data={orders}
        rowKey="DETAIL_ID"
        className={clsx({ copyMode: copyMode })}
        scrollX={true} // Enable horizontal scrolling
        onTableChange={handleTableChange}
        pagination={false}
      />

      {!orders.length && (
        <div className="w-full h-[60vh] flex flex-col justify-center items-center">
          <Image
            src="/assets/svg/Illustration-1.svg"
            className="h-[150px]"
            alt="Illustration"
            width={150}
            height={150}
          />

          <div className="text-[#4C4CC3] text-20 leading-[58px]">
            Hier siehst du in Kürze deine Bestellungen
          </div>
          <div className="max-w-[350px] text-14 text-center">
            Ab dem 01. Juli 2023 kannst du hier deine Bestellungen einsehen,
            verwalten und den aktuellen Bearbeitungsstand überprüfen.
          </div>

          <Link href="/backlinks">
            <button className="w-[220px] h-[45px] text-16 mt-6 font-semibold text-white bg-primary rounded-xl ">
              zurück zu Backlinks
            </button>
          </Link>
        </div>
      )}
    </div>
  );
}

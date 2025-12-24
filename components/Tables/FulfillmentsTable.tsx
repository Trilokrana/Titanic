import React from "react";
import { ChevronUpDownIcon, EnvelopeIcon } from "@heroicons/react/20/solid";
import { Table } from "flowbite-react";
import {
  HeadCell,
  TableCell,
  TableBody,
  TableHead,
  TableRow,
} from "../Customized/Table";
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
  const Columns = [
    {
      name: "ID",
      key: "ID",
      width: "20%",
    },
    {
      name: "DATE",
      key: "DATE",
      width: "10%",
    },
    ...[
      status === "FINISHED"
        ? {
            name: "COMPLETED IN",
            key: "COMPLETED IN",
            width: "10%",
          }
        : {
            name: "DAYS LEFT",
            key: "DAYS LEFT",
            width: "10%",
            allow_sort: true,
          },
    ],
    {
      name: "PRODUCT",
      key: "PRODUCT",
      width: "35%",
    },
    {
      name: "PRICE",
      key: "PRICE",
      width: "15%",
    },
    {
      name: "AAD PRICE",
      key: "AAD_PRICE",
      width: "15%",
    },
    {
      name: "CUSTOMER",
      key: "CUSTOMER",
      width: "15%",
    },
    {
      name: "DUE ON",
      key: "DUE ON",
      width: "5%",
    },
    {
      name: "STATUS",
      key: "STATUS",
      width: "20%",
    },
  ];

  const handleSortClick = (col: string, allowSort: boolean) => () => {
    if (!allowSort) return;
    onSort(col);
  };

  const handleCopy = (label: string, value: string) => () => {
    if (!copyMode) return;

    copy(value);
    message.success(`Copied ${label}!`);
  };

  const getCompletedInDays = (order: IFulfillment) => {
    if (!!!order.FULFILLED_AT) return "—";

    // if (order.DUE_ON === "today") {
    return (
      moment(order.FULFILLED_AT).diff(moment(order.CREATED_AT), "days") +
      " days"
    );
    // } else {
    //   let endDate = order.DUE_ON.substring(4);
    //   return (
    //     moment(order.FULFILLED_AT, "DD.MM.YYYY")
    //       // .format("DD.MM.YYYY");
    //       .diff(moment(endDate), "days") + " days"
    //   );
    // }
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

    // if (order.DUE_ON === "today") {
    // } else {
    //   let endDate = order.DUE_ON.substring(4);
    //   return (
    //     moment(endDate, "DD.MM.YYYY")
    //       .endOf("day")
    //       .subtract(6, "days")
    //       .diff(moment(), "days") + " days"
    //   );
    // }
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

    // --------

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

  return (
    <div className="px-[15px] overflow-y-hidden overflow-x-auto">
      <Table>
        <colgroup>
          {bulkMode && <col style={{ width: "50px" }}></col>}
          {Columns.map((col, index) => (
            <col key={index} style={{ width: col.width ?? "auto" }} />
          ))}
        </colgroup>

        <TableHead className="bg-white divide-y">
          {bulkMode && (
            <HeadCell className="bg-transparent">
              <Checkbox disabled />
            </HeadCell>
          )}
          {Columns.map((col, index) => (
            <HeadCell
              key={index}
              onClick={handleSortClick(col.key ?? col.name, !!col?.allow_sort)}
              className={`w-[20px] rounded-none cursor-pointer ${
                activeSortColumn === col.key ? "bg-secondary" : "bg-white"
              }`}
            >
              <button className="flex items-center whitespace-nowrap">
                <span className={!!col.key ? "" : "sr-only"}>{col.name}</span>
                {col?.allow_sort && (
                  <div>
                    <ChevronUpDownIcon className="h-3 w-4 ml-1" />
                  </div>
                )}
              </button>
            </HeadCell>
          ))}
        </TableHead>

        <TableBody className={clsx({ copyMode: copyMode })}>
          {orders.map((order, index) => (
            <TableRow key={index}>
              {bulkMode && (
                <TableCell>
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
                          selectedOrders?.filter(
                            (i) => i.DETAIL_ID !== order.DETAIL_ID
                          )
                        );
                      } else {
                        onSelectedOrdersChange([...selectedOrders, order]);
                      }
                    }}
                  />
                </TableCell>
              )}
              <TableCell
                onClick={handleCopy("Order ID", order.ID)}
                className="whitespace-nowrap"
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
              </TableCell>

              <TableCell
                onClick={handleCopy(
                  "Order Date",
                  moment(order.CREATED_AT).format("DD.MM.YY")
                )}
              >
                {moment(order.CREATED_AT).format("DD.MM.YY")}
              </TableCell>

              <TableCell onClick={handleCopy("Days Left", getDaysLeft(order))}>
                <span style={{ color: getDaysLeftColor(order) }}>
                  {getDaysLeft(order)}
                </span>
              </TableCell>

              <TableCell onClick={handleCopy("Product", order.PRODUCT)}>
                {copyMode ||
                order.IS_LINK_PACKAGE ||
                order.IS_FORENLINK ||
                order.IS_COMMUNITY_MENTIONS ? (
                  <span className="whitespace-nowrap">
                    {order?.PRODUCT ?? order?.PACKAGE}{" "}
                  </span>
                ) : (
                  <Link
                    href={`/admin/old_products?search=${order.PRODUCT}`}
                    className="flex items-center whitespace-nowrap text-gray-700 hover:text-gray-800"
                  >
                    {order.PRODUCT}
                  </Link>
                )}
              </TableCell>

              <TableCell
                onClick={handleCopy("Price", format(+order.PRICE))}
                className="whitespace-nowrap"
              >
                {format(
                  order.IS_LINK_PACKAGE || order.IS_FORENLINK
                    ? Math.round(+order.PRICE / order.BACKLINKS_COUNT)
                    : +order.PRICE
                )}{" "}
                €
              </TableCell>

              <TableCell
                onClick={handleCopy("AAD Price", format(+order.AAD_PRICE))}
                className="whitespace-nowrap"
              >
                {order.AAD_PRICE ? format(+order.AAD_PRICE) + " €" : "-"}
              </TableCell>

              <TableCell onClick={handleCopy("Email", order.EMAIL ?? "")}>
                {copyMode ? (
                  <span className="whitespace-nowrap">{order.EMAIL}</span>
                ) : (
                  <Link
                    href={`/admin/customers?search=${order.CUSTOMER_ID}`}
                    className="flex items-center whitespace-nowrap text-gray-700 hover:text-gray-800"
                  >
                    {truncate(order.EMAIL, 20)}
                  </Link>
                )}
              </TableCell>

              <TableCell
                onClick={handleCopy("DUE ON", order.DUE_ON)}
                className="whitespace-nowrap"
              >
                {order.DUE_ON === "today"
                  ? "Sofort"
                  : order.DUE_ON?.replace(".20", ".")}
              </TableCell>

              <TableCell>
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
                              className="min-w-[40px] w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-[#1A2742] text-white"
                            >
                              <AlternativeIcon className="h-6 w-6 stroke-white" />
                            </button>
                          </Tooltip>

                          <Tooltip title="7 days no action, send notification email">
                            <button
                              onClick={() =>
                                onAction("SEND_NOT_RESPONDING_MAIL", order)
                              }
                              className="min-w-[40px] w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-[#1A2742] text-white"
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
                              className="min-w-[40px] w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-[#1A2742] text-white"
                            >
                              <XCircleIcon className="h-6 w-6" />
                            </button>
                          </Tooltip>

                          {order.TEXT_APPROVAL && !order.TEXT_APPROVED ? (
                            <Tooltip title="Approve content">
                              <button
                                onClick={() => {
                                  if (order.TEXT_APPROVAL_LINK?.length)
                                    return message.info(
                                      "Content already sent!"
                                    );
                                  onAction("APPROVE_CONTENT", order);
                                }}
                                className={clsx(
                                  "min-w-[40px] w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-primary text-content",
                                  {
                                    "opacity-60":
                                      order.TEXT_APPROVAL_LINK?.length,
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
                              className="min-w-[40px] w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-[#1A2742] text-white"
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
                              disabled={
                                order.TEXT_APPROVAL && !order.TEXT_APPROVED
                              }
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
                            className="min-w-[40px] w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-red-400 text-white"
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
                          className="w-full h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-[#C34B4B] text-white"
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
                        className="w-full min-w-[180px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-primary text-white"
                      >
                        <HourGlassIcon className="h-[18px] w-[18px] mr-1.5" />
                        Proceeding
                      </button>
                    )}

                    {order.STATUS === "CANCELLED" && (
                      <button className="w-[280px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-[#1A2742] text-white">
                        <XCircleIcon className="h-6 w-6 mr-1.5" />
                        Order Cancelled
                      </button>
                    )}

                    {order.STATUS === "FINISHED" && (
                      <button
                        onClick={() => onAction("DETAILS", order)}
                        className="w-full min-w-[230px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-[#4BC34B] text-white"
                      >
                        <CheckIcon2 className="h-[18px] w-[18px] mr-1.5" />
                        Order Finished
                      </button>
                    )}
                  </>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {!orders.length && (
        <div className="w-full h-[60vh] flex flex-col justify-center items-center">
          <Image
            src="/assets/svg/Illustration-1.svg"
            className="h-[150px]"
            alt="Illustration"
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

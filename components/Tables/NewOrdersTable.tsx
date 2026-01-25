"use client";

import { IOrdersList } from "@/types/order";
import { formatNumber, getProductName } from "@/utils/functions";
import { cn } from "@/utils/cn";
import moment from "moment";
import { useLocale, useTranslations } from "next-intl";
import {
  HeadCell,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "../Customized/Table";
import { useRouter } from "@/i18n/routing";

let NewOrdersTableColumns = [
  { name: "Date", key: "Date" },
  { name: "Order ID", key: "Order ID" },
  { name: "Price", key: "Price" },
  { name: "Publisher/Product", key: "Publisher/Product" },
  { name: "Project", key: "Project" },
  { name: "Status", key: "Status" },
];

interface NewOrdersTableProps {
  orders: IOrdersList;
  project?: string;
}

export default function NewOrdersTable({
  orders,
  project,
}: NewOrdersTableProps) {
  const router = useRouter();
  const t = useTranslations("Orders");
  const lang = useLocale();

  const getRedirectUrl = (order: any) => {
    let base = "/orders/";
    let type = "";
    let orderId = order.ID;
    let query = "";

    if (orderId?.includes("LBDO")) {
      type = "disavow/";
    } else if (orderId?.includes("LBPO")) {
      type = "press-release/";
    }

    if (project?.length) {
      query = `?backUrl=/projects/${encodeURIComponent(project)}`;
    }

    return base + type + orderId + query;
  };

  return (
    <div className="px-[15px] overflow-y-hidden overflow-x-auto">
      <table className="w-full text-left  border-collapse ">
        <thead>
          <tr>
            {NewOrdersTableColumns.map((col) => (
              <HeadCell
                key={col.key}
                className="bg-transparent normal-case h-[44px!important] text-[12px!important] font-[400!important] align-middle"
                style={{ fontSize: 14 }}
              >
                <div className="flex items-center  h-full w-full">
                  <span className="text-[12px!important] font-[400!important] tracking-tight">
                    {t(col.name)}
                  </span>
                </div>
              </HeadCell>
            ))}
          </tr>
        </thead>
        <tbody>
          {orders.map((order, index) => (
            <TableRow
              key={index}
              onClick={() => router.push(getRedirectUrl(order))}
              className="cursor-pointer hover:bg-gray-50 transition-colors border-b"
            >
              <TableCell>
                {moment(order.CREATED_AT).format("DD.MM.YYYY")}
              </TableCell>
              <TableCell>{order.ID}</TableCell>
              <TableCell>
                {formatNumber(+order.PRICE + +order.EXTRAS_PRICE, lang, true)}€
              </TableCell>
              <TableCell>{getProductName(order)}</TableCell>
              <TableCell>{order.PROJECT ?? "-"}</TableCell>
              {!!order.LAST_ORDER_ACTIVITY_TYPE ? (
                <TableCell>
                  <div
                    className={cn(
                      "whitespace-nowrap w-fit h-[22px] px-[14px] border rounded-[16px] capitalize text-center text-12 font-medium flex items-center justify-center",
                      {
                        "text-[#067647] border-[#ABEFC6] bg-[#ECFDF3]":
                          order.COMMON_STATUS === "FINISHED" &&
                          order.LAST_ORDER_ACTIVITY_TYPE === "ORDER_COMPLETED",
                        "text-[#026AA2] border-[#B9E6FE] bg-[#F0F9FF]":
                          (order.COMMON_STATUS === "PROCEEDING" ||
                            order.COMMON_STATUS === "CUSTOMIZED" ||
                            (order.COMMON_STATUS === "FINISHED" &&
                              order.LAST_ORDER_ACTIVITY_TYPE !==
                                "ORDER_COMPLETED")) &&
                          order.LAST_ORDER_ACTIVITY_STATUS !==
                            "ACTION_REQUIRED",

                        "!text-[#B54708] !border-[#FEDF89] !bg-[#FFFAEB]":
                          order.COMMON_STATUS === "PLACED" ||
                          (order.TEXT_APPROVAL &&
                            order.TEXT_APPROVAL_LINK?.length &&
                            !order.TEXT_APPROVED) ||
                          order.LAST_ORDER_ACTIVITY_STATUS ===
                            "ACTION_REQUIRED",
                        "text-content border-outline-2 bg-[#F9FAFB]":
                          order.COMMON_STATUS === "CANCELLED",
                      }
                    )}
                  >
                    {t(
                      ((order.TEXT_APPROVAL &&
                        order.TEXT_APPROVAL_LINK?.length &&
                        !order.TEXT_APPROVED) ||
                      order.LAST_ORDER_ACTIVITY_STATUS === "ACTION_REQUIRED"
                        ? "action"
                        : order.COMMON_STATUS === "FINISHED"
                          ? order.LAST_ORDER_ACTIVITY_TYPE === "ORDER_COMPLETED"
                            ? "FINISHED"
                            : "PROCEEDING"
                          : order.COMMON_STATUS
                      )?.toLowerCase()
                    )}
                  </div>
                </TableCell>
              ) : (
                <TableCell>
                  <div
                    className={cn(
                      "whitespace-nowrap w-fit h-[22px] px-[14px] border rounded-[16px] capitalize text-center text-[12px] font-medium flex items-center justify-center",
                      {
                        "text-[#067647] border-[#ABEFC6] bg-[#ECFDF3]":
                          order.COMMON_STATUS === "FINISHED",
                        "text-[#026AA2] border-[#B9E6FE] bg-[#F0F9FF]":
                          order.COMMON_STATUS === "PROCEEDING" ||
                          (order.COMMON_STATUS === "CUSTOMIZED" &&
                            !order.AWAITING_CONTENT_APPROVAL),
                        "text-[#B54708] border-[#FEDF89] bg-[#FFFAEB]":
                          order.COMMON_STATUS === "PLACED" ||
                          order.AWAITING_CONTENT_APPROVAL,
                        "text-content border-outline-2 bg-[#F9FAFB]":
                          order.COMMON_STATUS === "CANCELLED",
                      }
                    )}
                  >
                    {t(
                      order.AWAITING_CONTENT_APPROVAL
                        ? "action"
                        : order.COMMON_STATUS?.toLowerCase()
                    )}
                  </div>
                </TableCell>
              )}
            </TableRow>
          ))}
        </tbody>
      </table>
    </div>
  );
}

"use client";

import { IOrdersList } from "@/types/order";
import { formatNumber, getProductName } from "@/utils/functions";
import { cn } from "@/utils/cn";

import moment from "moment";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import {
  HeadCell,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "../Customized/Table";
import { IContentSubscription } from "@/types/premium-content";
import { getTitle } from "@/data/premium-content";

let ContentSubTableColumns = [
  {
    name: "Date",
    key: "Date",
  },
  {
    name: "Subscription ID",
    key: "Subscription ID",
  },
  {
    name: "Amount",
    key: "Amount",
  },
  {
    name: "Plan",
    key: "Plan",
  },
  {
    name: "Texts / Month",
    key: "Texts / Month",
  },
  {
    name: "Status",
    key: "Status",
  },
];

interface ContentSubTableProps {
  orders: IContentSubscription[];
}

export default function ContentSubTable({ orders }: ContentSubTableProps) {
  const router = useRouter();
  const t = useTranslations("Orders");
  const lang = useLocale();

  return (
    <div className="px-[15px] overflow-y-hidden overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr>
            {ContentSubTableColumns.map((col) => (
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
              onClick={() =>
                router.push(
                  "/orders/subs/" +
                  order.ID +
                  "?backUrl=%2Forders%23CONTENT_SUBSCRIPTIONS"
                )
              }
              className="cursor-pointer"
            >
              <TableCell>
                {moment(order.CREATED_AT).format("DD.MM.YYYY")}
              </TableCell>
              <TableCell>{order.ID}</TableCell>
              <TableCell>
                {formatNumber(
                  +(order.PRICE ?? 0) + (order.EXTRAS_PRICE ?? 0),
                  lang,
                  true
                )}
                €
              </TableCell>
              <TableCell>{getTitle(order.PLAN, false, false)}</TableCell>
              <TableCell>{order.TEXTS_PER_MONTH} / month</TableCell>
              <TableCell>
                <div
                  className={cn(
                    "whitespace-nowrap w-fit h-[22px] px-[14px] border! rounded-[16px] capitalize text-center text-[12px] font-medium tracking-tighter",
                    {
                      "text-[#067647] border-[#ABEFC6] bg-[#ECFDF3]":
                        order.STATUS === "FINISHED",
                      "text-[#026AA2] border-[#B9E6FE] bg-[#F0F9FF]":
                        order.STATUS === "PROCEEDING" ||
                        order.STATUS === "CUSTOMIZED",
                      "text-[#B54708] border-[#FEDF89] bg-[#FFFAEB]":
                        order.STATUS === "PLACED",
                      "text-content border-outline-2 bg-[#F9FAFB]":
                        order.STATUS === "CANCELLED",
                    }
                  )}
                >
                  {t(order.STATUS?.toLowerCase())}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </table>
    </div>
  );
}

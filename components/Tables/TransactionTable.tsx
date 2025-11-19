import { IBalanceTransaction } from "@/types/balance";
import { formatNumber } from "@/utils/functions";
import { cn } from "@/utils/cn";
import { Table } from "flowbite-react";
import moment from "moment";
import useTranslation from "next-translate/useTranslation";
import Link from "next/link";
import { Popover } from "antd";
import {
  HeadCell,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "../Customized/Table";

let TransactionColumns = [
  {
    name: "Date",
    key: "Date",
    buttonClass: "",
  },
  {
    name: "Related Order",
    key: "Related Order",
    buttonClass: "",
  },
  {
    name: "Transaction",
    key: "Transaction",
    buttonClass: "",
  },
  {
    name: "Status",
    key: "Status",
    buttonClass: "",
  },
  {
    name: "Amount",
    key: "Amount",
    buttonClass: " absolute right-0 top-0 ",
  },
  {
    name: "Notes",
    key: "Notes",
    buttonClass: "",
  },
  {
    name: "New balance",
    key: "New balance",
    buttonClass: " absolute right-0 top-0 ",
  },
];

interface TransactionTableProps {
  transactions: IBalanceTransaction[];
  adminView?: boolean;
}

export default function TransactionTable({
  transactions,
  adminView = false,
}: TransactionTableProps) {
  const { t, lang } = useTranslation("global");

  return (
    <div className="px-[15px] overflow-y-hidden overflow-x-auto">
      <Table>
        <TableHead>
          {TransactionColumns.map((col) => (
            <HeadCell
              key={col.key}
              className="bg-transparent min-w-[100px] normal-case h-[44px!important] text-[12px!important] font-[500!important]"
              style={{ fontSize: 14 }}
            >
              <button
                className={cn(
                  "h-[44px] flex items-center text-[12px!important] font-[500!important]",
                  col.buttonClass
                )}
              >
                {t(col.name)}
              </button>{" "}
            </HeadCell>
          ))}
        </TableHead>
        <TableBody>
          {transactions?.map((item, index) => {
            const noteText = item.NOTES ?? "-";
            const showPopover = String(noteText).length > 80;

            return (
              <TableRow key={index}>
                <TableCell>
                  {moment(item.CREATED_AT).format("DD.MM.YYYY")}
                </TableCell>
                <TableCell>
                  {adminView ? (
                    <span>{!!item.ORDER_ID ? `#${item.ORDER_ID}` : "-"}</span>
                  ) : (
                    <Link
                      href={`/orders/${item.ORDER_ID}`}
                      className="flex items-center font-semibold text-[#3E4FEA] whitespace-nowrap"
                    >
                      {!!item.ORDER_ID ? `#${item.ORDER_ID}` : "-"}
                    </Link>
                  )}
                </TableCell>
                <TableCell>
                  <span className="whitespace-nowrap">{t(item.TYPE)}</span>
                </TableCell>
                <TableCell>
                  <span>{t(item.STATUS)}</span>
                </TableCell>
                {/* <TableCell>{t(item.PRODUCT ?? "-")}</TableCell> */}
                <TableCell className="text-right ">
                  <div className="">
                    <span
                      className={cn("whitespace-nowrap", {
                        "text-[#369F17]": ![
                          "WITHDRAWAL",
                          "REDEMPTION",
                          "ALTERNATIVE_REDEMPTION",
                          "CORRECTION",
                        ].includes(item.TYPE),
                      })}
                    >
                      {[
                        "WITHDRAWAL",
                        "REDEMPTION",
                        "ALTERNATIVE_REDEMPTION",
                        "CORRECTION",
                      ].includes(item.TYPE)
                        ? "-"
                        : "+"}{" "}
                      {formatNumber(Math.abs(item.AMOUNT), lang, true)} €
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  {showPopover ? (
                    <Popover
                      content={
                        <div className="max-w-[320px] break-words whitespace-pre-wrap">
                          {noteText}
                        </div>
                      }
                      placement="topLeft"
                    >
                      <span className="block max-w-[260px] truncate">
                        {noteText}
                      </span>
                    </Popover>
                  ) : (
                    <span className="block max-w-[260px] truncate">
                      {noteText}
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="pr-[16px]">
                    <span className="whitespace-nowrap">
                      {formatNumber(item.NEW_BALANCE, lang, true)} €
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

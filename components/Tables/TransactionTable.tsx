import { IBalanceTransaction } from "@/types/balance";
import { formatNumber } from "@/utils/functions";
import { cn } from "@/utils/cn";
import moment from "moment";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { Popover, Table } from "antd";
import type { ColumnsType } from "antd/es/table";

interface TransactionTableProps {
  transactions: IBalanceTransaction[];
  adminView?: boolean;
}

export default function TransactionTable({
  transactions,
  adminView = false,
}: TransactionTableProps) {
  const t = useTranslations("transaction_table");
  const lang = useLocale();

  // Define columns configuration for Ant Design
  const columns: ColumnsType<IBalanceTransaction> = [
    {
      title: t("Date"),
      dataIndex: "CREATED_AT",
      key: "CREATED_AT",
      render: (date) => moment(date).format("DD.MM.YYYY"),
    },
    {
      title: t("Related Order"),
      dataIndex: "ORDER_ID",
      key: "ORDER_ID",
      render: (orderId) => {
        if (!orderId) return "-";
        if (adminView) return <span>#{orderId}</span>;
        return (
          <Link
            href={`/orders/${orderId}`}
            className="font-semibold text-[#3E4FEA] whitespace-nowrap"
          >
            #{orderId}
          </Link>
        );
      },
    },
    {
      title: t("Transaction"),
      dataIndex: "TYPE",
      key: "TYPE",
      render: (type) => <span className="whitespace-nowrap">{t(type)}</span>,
    },
    {
      title: t("Status"),
      dataIndex: "STATUS",
      key: "STATUS",
      render: (status) => <span>{t(status)}</span>,
    },
    {
      title: t("Amount"),
      dataIndex: "AMOUNT",
      key: "AMOUNT",
      align: "right", // Replaces 'absolute right-0' logic
      render: (amount, record) => {
        const isNegative = [
          "WITHDRAWAL",
          "REDEMPTION",
          "ALTERNATIVE_REDEMPTION",
          "CORRECTION",
        ].includes(record.TYPE);

        return (
          <span
            className={cn("whitespace-nowrap font-medium", {
              "text-[#369F17]": !isNegative,
            })}
          >
            {isNegative ? "-" : "+"} {formatNumber(Math.abs(amount), lang, true)} €
          </span>
        );
      },
    },
    {
      title: t("Notes"),
      dataIndex: "NOTES",
      key: "NOTES",
      render: (notes) => {
        const noteText = notes ?? "-";
        const showPopover = String(noteText).length > 80;

        if (showPopover) {
          return (
            <Popover
              content={
                <div className="max-w-[320px] break-words whitespace-pre-wrap">
                  {noteText}
                </div>
              }
              placement="topLeft"
            >
              <span className="block max-w-[260px] truncate cursor-pointer">
                {noteText}
              </span>
            </Popover>
          );
        }

        return <span className="block max-w-[260px] truncate">{noteText}</span>;
      },
    },
    {
      title: t("New balance"),
      dataIndex: "NEW_BALANCE",
      key: "NEW_BALANCE",
      align: "right",
      render: (balance) => (
        <span className="whitespace-nowrap">
          {formatNumber(balance, lang, true)} €
        </span>
      ),
    },
  ];

  return (
    <div className="px-[15px] overflow-hidden">
      <Table
        columns={columns}
        dataSource={transactions}
        rowKey={(record) => record.ID || Math.random().toString()} // Ensure unique key
        pagination={false} // Matches your previous design (no internal pagination)
        scroll={{ x: true }} // Enables horizontal scroll on small screens
        className="text-[14px]"
      />
    </div>
  );
}
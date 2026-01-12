"use client";

import { CheckIcon2 } from "@/components/Icons";
import { IWithdrawal } from "@/types/withdrawal";
import Axios from "@/utils/axios";
import { ArrowUturnLeftIcon } from "@heroicons/react/24/outline";
import { Modal } from "antd";
import moment from "moment";
import { Link } from "@/i18n/routing";
import { Table } from "@/components/Customized/Table";
import IUProtected from "../Others/IUProtected";
import { useMessage } from "@/hooks/useMessage";
import type { ColumnsType } from "antd/es/table";
import clsx from "clsx";
import Button from "../Customized/Button";

interface Props {
  data: IWithdrawal[];
  onUpdate: () => void;
}

export default function WithdrawalTable({ data, onUpdate }: Props) {
  const message = useMessage();
  const [modal, contextHolder] = Modal.useModal();

  const updateStatus = async (
    item: IWithdrawal,
    status: "PAID" | "PENDING"
  ) => {
    await Axios.post("/api/admin/update-withdrawal", {
      ...item,
      STATUS: status,
    });
    message.success(`Withdrawal marked ${status}`);
    onUpdate();
  };

  const columns: ColumnsType<IWithdrawal> = [
    {
      title: "Date",
      dataIndex: "CREATED_AT",
      render: (date) => moment(date).format("DD.MM.YYYY"),
    },
    {
      title: "Customer",
      render: (_, item) => (
        <Link
          href={`/admin/customers?search=${item.CUSTOMER_ID}`}
          className="font-semibold text-primary"
        >
          #{item.CUSTOMER_ID}
        </Link>
      ),
    },
    { title: "Email", dataIndex: "CUSTOMER_EMAIL" },
    {
      title: "Type",
      dataIndex: "TYPE",
      render: (type) => (
        <span className="capitalize">{type?.toLowerCase()}</span>
      ),
    },
    { title: "Amount", dataIndex: "AMOUNT", render: (val) => `${val} €` },
    { title: "Status", dataIndex: "STATUS" },
    {
      title: "Action",
      key: "action",
      render: (_, item) => (
        <IUProtected permissions={["WITHDRAWALS-ALL-manage"]}>
          <Button
            onClick={() =>
              modal.confirm({
                title:
                  item.STATUS === "PAID"
                    ? 'Revert to "PENDING"?'
                    : 'Mark as "PAID"?',
                onOk: () =>
                  updateStatus(
                    item,
                    item.STATUS === "PAID" ? "PENDING" : "PAID"
                  ),
              })
            }
            className={clsx(
              "w-10 h-10",
              item.STATUS === "PAID" ? "bg-red-400!" : "bg-[#4BC34B]!"
            )}
            icon={
              item.STATUS === "PAID" ? (
                <ArrowUturnLeftIcon className="h-5 w-5 text-white!" />
              ) : (
                <CheckIcon2 className="h-5 w-5 text-white!" />
              )
            }
          />
        </IUProtected>
      ),
    },
  ];

  return (
    <>
      {contextHolder}
      <Table columns={columns} data={data} rowKey="CREATED_AT" />
    </>
  );
}

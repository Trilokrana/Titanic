"use client";
import { CheckIcon2 } from "@/components/Icons";
import { IWithdrawal } from "@/types/withdrawal";
import Axios from "@/utils/axios";
import { ArrowUturnLeftIcon } from "@heroicons/react/24/outline";
import { Modal } from "antd";
import { Table } from "flowbite-react";
import moment from "moment";
import { Link } from "@/i18n/routing";
import {
  HeadCell,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "../Customized/Table";
import IUProtected from "../Others/IUProtected";
import { useMessage } from "@/hooks/useMessage";

let TransactionColumns = [
  {
    name: "Date",
    key: "Date",
  },
  {
    name: "Customer",
    key: "Customer",
  },
  {
    name: "Email",
    key: "Email",
  },
  {
    name: "Type",
    key: "Type",
  },
  {
    name: "Amount",
    key: "Amount",
  },
  {
    name: "Status",
    key: "Status",
  },
  {
    name: "",
    key: "Action",
  },
];

interface WithdrawalTableProps {
  data: IWithdrawal[];
  onUpdate: () => void;
}

export default function WithdrawalTable({
  data,
  onUpdate,
}: WithdrawalTableProps) {
  const message = useMessage();
  const [modal, contextHolder] = Modal.useModal();
  const toggleConfirmModal = (item: IWithdrawal) => {
    modal.confirm({
      title: `Update the Withdrawal Payment Status to "PAID"?`,
      okText: "Confirm",
      okButtonProps: {
        className: "bg-[#369F17!important] hover:bg-[#369F17CC!important]",
      },
      onOk: async () => {
        await Axios.post("/api/admin/update-withdrawal", {
          ...item,
          STATUS: "PAID",
        }).then((res) => {
          if (res.data?.data?.length) {
            message.success("Withdrawal marked Paid successfully!");
            onUpdate();
          }
        });
      },
    });
  };

  const toggleRevertModal = (item: IWithdrawal) => {
    modal.confirm({
      title: `Revert the Withdrawal Payment Status to "PENDING"?`,
      okText: "Confirm",
      okButtonProps: {
        className: "bg-[#369F17!important] hover:bg-[#369F17CC!important]",
      },
      onOk: async () => {
        await Axios.post("/api/admin/update-withdrawal", {
          ...item,
          STATUS: "PENDING",
        }).then((res) => {
          if (res.data?.data?.length) {
            message.success("Withdrawal marked Pending successfully!");
            onUpdate();
          }
        });
      },
    });
  };

  return (
    <div className="px-[15px] overflow-y-hidden overflow-x-auto">
      {contextHolder}
      <Table>
        <TableHead>
          <TableRow>
            {TransactionColumns.map((col) => (
              <HeadCell
                key={col.key}
                className="bg-transparent normal-case h-[44px!important] text-[12px!important] font-[500!important]"
                style={{ fontSize: 14 }}
              >
                <button className="h-[44px] flex items-center text-[12px!important] font-[500!important]">
                  {col.name}
                </button>{" "}
              </HeadCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {data.map((item, index) => (
            <TableRow key={index}>
              <TableCell>
                {moment(item.CREATED_AT).format("DD.MM.YYYY")}
              </TableCell>
              <TableCell>
                <Link
                  href={`/admin/customers?search=${item.CUSTOMER_ID}`}
                  className="flex items-center font-semibold text-[#3E4FEA] whitespace-nowrap"
                >
                  #{item.CUSTOMER_ID}
                </Link>
              </TableCell>
              <TableCell>{item.CUSTOMER_EMAIL}</TableCell>
              <TableCell>
                <span className="capitalize">{item.TYPE?.toLowerCase()}</span>
              </TableCell>
              <TableCell>{item.AMOUNT ?? "-"}</TableCell>
              <TableCell>{item.STATUS ?? "-"}</TableCell>
              <IUProtected permissions={["WITHDRAWALS-ALL-manage"]}>
                <TableCell>
                  {item.STATUS === "PAID" ? (
                    <button
                      onClick={() => toggleRevertModal(item)}
                      className="w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-red-400 !text-white"
                    >
                      <ArrowUturnLeftIcon className="h-6 w-6" />
                    </button>
                  ) : (
                    <button
                      onClick={() => toggleConfirmModal(item)}
                      className="w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-[#4BC34B] text-content"
                    >
                      <CheckIcon2 className="h-5 w-5" />
                    </button>
                  )}
                </TableCell>
              </IUProtected>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

import React, { useEffect, useState } from "react";
import { ModalProps } from "flowbite-react";
import { Inter } from "next/font/google";
import { cn } from "@/utils/cn";
import { ICustomerAdmin as ICustomer } from "@/types/customer";
import { UsersCheckedIcon, UsersPlainIcon } from "@/components/Icons";
import { message, Select } from "antd";
import PopupModal from "../Others/PopupModal";
import FormButton from "../../Customized/FormButton";
import Axios from "@/utils/axios";
import { IOrder } from "@/types/order";

const inter = Inter({ subsets: ["latin"] });

interface AdminPrCustomizeModalProps extends ModalProps {
  order: IOrder;
  onStatusChange: (updatedCustomer: ICustomer) => void;
}

export default function AdminPrCustomizeModal({
  onStatusChange,
  ...props
}: AdminPrCustomizeModalProps) {
  const [loading, setLoading] = useState(false);

  const handleCustomize = async () => {
    try {
      setLoading(true);
      const res = await Axios.post("/api/admin/order/customize-pr-order", {
        order_id: props.order?.ID,
        customer_id: props.order?.CUSTOMER_ID,
      });
      message.success(`Changed the status to customized successfully!`);
      // @ts-ignore
      onStatusChange();
      // @ts-ignore
      props?.onClose();
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PopupModal
      open={props?.show}
      onClose={props.onClose}
      header={
        <div className="flex items-center gap-5">
          <div>
            <div className={cn("text-18 font-semibold text-gray-900")}>
              Customize Order
            </div>
            <div className="text-14 text-gray-600 whitespace-nowrap">
              Are you sure?
            </div>
          </div>
        </div>
      }
      footer={
        <div className="w-full grid grid-cols-2 gap-4">
          <button
            type="button"
            disabled={loading}
            onClick={props?.onClose}
            className="h-[50px] text-16 w-full font-semibold rounded-lg flex justify-center items-center bg-white text-gray-700 border border-[#D0D5DD] shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
          >
            Cancel
          </button>
          <FormButton
            loading={loading}
            onClick={handleCustomize}
            className="h-[50px] text-16 w-full font-semibold rounded-lg flex justify-center items-center bg-primary text-white "
          >
            Yes
          </FormButton>
        </div>
      }
    >
      <div className="text-16 leading-24 font-semibold flex justify-between pb-4">
        The order for PR content will be marked as customized!
      </div>
    </PopupModal>
  );
}

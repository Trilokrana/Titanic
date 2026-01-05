import React, { useEffect, useState } from "react";
import { ModalProps } from "flowbite-react";
import { Inter } from "next/font/google";
import { cn } from "@/utils/cn";
import { ICustomerAdmin as ICustomer } from "@/types/customer";
import {
  CheckVerifiedIcon,
  UsersCheckedIcon,
  UsersPlainIcon,
} from "@/components/Icons";
import { Select } from "antd";
import PopupModal from "../Others/PopupModal";
import FormButton from "../../Customized/FormButton";
import Axios from "@/utils/axios";
import { toBoolean } from "@/utils/functions";
import { useTranslations } from "next-intl";
import { useMessage } from "@/hooks/useMessage";

const inter = Inter({ subsets: ["latin"] });

interface CustomerSettingsModalProps extends ModalProps {
  customer: ICustomer;
  onStatusChange: (updatedCustomer: ICustomer) => void;
}

export default function CustomerSettingsModal({
  customer,
  onStatusChange,
  ...props
}: CustomerSettingsModalProps) {
  const t = useTranslations("AdminCustomers.customerSettings");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedVerification, setSelectedVerification] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (customer) {
      setSelectedVerification(customer.IS_VERIFIED + "");
      console.log("selectedVerification", customer.IS_VERIFIED);
    }
    if (customer.STATUS) {
      setSelectedStatus(customer.STATUS);
    }
  }, [customer]);

  const message = useMessage();
  console.log({ selectedStatus, selectedVerification });

  const handleSaveClick = async () => {
    setSaving(true);
    try {
      if (
        selectedStatus !== customer.STATUS ||
        customer.IS_VERIFIED != toBoolean(selectedVerification)
      ) {
        let dataToUpdate: any = {};

        if (selectedStatus !== customer.STATUS) {
          dataToUpdate.STATUS = selectedStatus;
        }

        if (customer.IS_VERIFIED != toBoolean(selectedVerification)) {
          dataToUpdate.IS_VERIFIED = toBoolean(selectedVerification);
        }

        let { data, error } = await Axios.post("/api/admin/update-customer", {
          ...dataToUpdate,
          ID: customer.ID,
        }).then((res) => res.data);

        if (selectedStatus === "DEACTIVATED") {
          await Axios.post("/api/admin/clear-cart", {
            customerId: customer.ID,
          });
        }
        message.success(t("updateSuccess"));

        // @ts-ignore
        onStatusChange(data as ICustomer);
        // @ts-ignore
        props?.onClose();

        if (!!error) {
          console.log(error);
          return message.error(error.message);
        }
      }
    } catch (error: any) {
      message.error(error.message);
      console.log(error);
    } finally {
      setSaving(false);
    }
  };

  if (!!!customer.STATUS) return null;

  return (
    <PopupModal
      open={props?.show}
      onClose={props.onClose}
      header={
        <div className="!flex !items-center !gap-5">
          <div className="!p-4 !border !rounded-lg">
            <UsersCheckedIcon />
          </div>
          <div>
            <div className={cn("!text-18 !font-semibold !text-gray-900")}>
              {t("title")}
            </div>
            <div className="!text-sm !text-gray-600 !whitespace-nowrap">
              {t("description")}
            </div>
          </div>
        </div>
      }
      footer={
        <div className="w-full grid grid-cols-2 gap-4">
          <button
            type="button"
            disabled={saving}
            onClick={props?.onClose}
            className="h-[50px] text-16 w-full font-semibold rounded-lg flex justify-center items-center !bg-white text-gray-700 border border-[#D0D5DD] shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
          >
            {t("cancel")}
          </button>
          <FormButton
            loading={saving}
            onClick={handleSaveClick}
            className="h-[50px] text-16 w-full font-semibold rounded-lg flex justify-center items-center bg-primary !text-white "
          >
            {t("save")}
          </FormButton>
        </div>
      }
    >
      <div className="text-16 leading-24 flex justify-between border-b pb-4">
        <div className="font-semibold text-content">{t("status")}:</div>
        <div className="text-[#00A91F] font-bold capitalize">
          {customer.STATUS?.split("_")?.join(" ")}
        </div>
      </div>

      <div className="text-14 leading-24 mt-4 mb-4">
        <div className="font-semibold text-content mb-2">
          {t("customerStatus")}
        </div>

        <div className="w-full h-[45px] flex justify-center items-center border border-gray-300 text-gray-900 rounded-lg">
          <div className="ml-4 mr-1">
            <UsersPlainIcon />
          </div>
          <Select
            id="countries"
            variant="borderless"
            value={selectedStatus}
            onChange={(val: any) => setSelectedStatus(val)}
            className="border-0 bg-transparent text-gray-900 text-16 leading-24 font-medium rounded-lg outline-none shadow-none focus:border-0 focus:outline-none block w-full"
            style={{ border: "none" }}
          >
            <Select.Option value="SIGNED_UP">{t("signedUp")}</Select.Option>
            <Select.Option value="REGISTERED">{t("registered")}</Select.Option>
            <Select.Option value="CUSTOMER">{t("customer")}</Select.Option>
            <Select.Option value="DEACTIVATED">
              {t("deactivated")}
            </Select.Option>
          </Select>
        </div>
      </div>

      <div className="text-14 leading-24 mt-6 mb-4">
        <div className="font-semibold text-content mb-2">
          {t("verificationStatus")}
        </div>

        <div className="w-full h-[45px] flex justify-center items-center border border-gray-300 text-gray-900 rounded-lg">
          <div className="ml-4 mr-1">
            <CheckVerifiedIcon />
          </div>
          <Select
            id="countries"
            variant="borderless"
            value={selectedVerification}
            onChange={(val: any) => setSelectedVerification(val)}
            className="border-0 bg-transparent text-gray-900 text-16 leading-24 font-medium rounded-lg outline-none shadow-none focus:border-0 focus:outline-none block w-full"
            style={{ border: "none" }}
          >
            <Select.Option value="true">{t("verified")}</Select.Option>
            <Select.Option value="false">{t("unverified")}</Select.Option>
          </Select>
        </div>
      </div>
    </PopupModal>
  );
}

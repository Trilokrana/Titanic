import { useShared } from "@/context/SharedContext";
import { IOrderDetails } from "@/types/order";
import Axios from "@/utils/axios";
import { formatNumber } from "@/utils/functions";
import { message, ModalProps } from "antd";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import Modal from "../../Customized/Modal";

interface CancelOrderModalProps extends ModalProps {
  order: IOrderDetails;
  apiProps: any;
  onCancelled: () => void;
}

export default function CancelOrderModalClient({
  order,
  onCancelled,
  apiProps = {},
  ...props
}: CancelOrderModalProps) {
  const t = useTranslations("global");
  const locale = useLocale();
  const { customer, setCustomer } = useShared();
  const [loading, setLoading] = useState(false);

  const handleOk = () => setLoading(true);

  const handleCancelOrder = async () => {
    try {
      const res = await Axios.post("/api/v2/orders/cancel-order", {
        order_id: order.ID,
        ...apiProps,
      });
      const { data, error } = res?.data ?? {};

      if (!!error) {
        message.error("SOMETHING_WRONG");
        return console.log(error);
      }


      const balancePayload = Array.isArray(data) ? data[0] : data;
      const newBalance = balancePayload ? balancePayload.NEW_BALANCE : undefined;
      if (newBalance != null) {
        setCustomer({ ...customer, BALANCE: newBalance });
      }
      message.success("Order cancelled successfully!");
      onCancelled();
    } catch (err) {
      console.error(err);
      message.error("SOMETHING_WRONG");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (loading) {
      handleCancelOrder();
    }
  }, [loading]);

  return (
    <Modal
      {...props}
      okType="danger"
      cancelButtonProps={{
        className: "bg-[#3646E7] text-white hover:!text-gray-300 border-0",
      }}
      okButtonProps={{
        loading: loading,
        className:
          "bg-[#F1F4F9!important] hover:bg-[#F1F4F9CC!important] text-content hover:!text-gray-500",
      }}
      title={t("Cancel order")}
      okText={t("Cancel order")}
      cancelText={t("Back")}
      onOk={handleOk}
    >
      <div className="mb-[20px] text-14 text-content">
        {t("Are you sure you want to cancel this order?")}
      </div>

      <div className="bg-white border border-[#EEF0F3] rounded-[8px]">
        <div className="h-[60px] px-[24px] border-b border-secondary flex items-center">
          <span className="text-16 font-semibold">{t("Balance")}</span>
        </div>

        <div className="px-[24px] pb-[16px] text-content">
          <div className="h-[44px] border-b border-[#EEF0F3] flex justify-between items-center">
            <span className="text-14">{t("Current balance")}</span>
            <span className="text-14 font-medium">
              {formatNumber(customer.BALANCE, locale, true)} €
            </span>
          </div>
          <div className="h-[44px] border-b border-[rgb(238,240,243)] flex justify-between items-center">
            <span className="text-14">
              {t("Refund from order")} #{order.ID}
            </span>
            <span className="text-14 font-medium">
              + {formatNumber(+order.PRICE + +order.EXTRAS_PRICE, locale, true)}{" "}
              €
            </span>
          </div>
          <div className="min-h-[44px] mt-[10px] flex justify-between items-center">
            <span className="text-14 font-semibold">
              {t("New credit balance")}
            </span>
            <span className="text-20 font-semibold">
              {formatNumber(
                +order.PRICE + +order.EXTRAS_PRICE + +customer.BALANCE,
                locale,
                true
              )}{" "}
              €
            </span>
          </div>
        </div>
      </div>

      <div className="mt-[20px] text-14 text-content">
        {t(
          "After cancellation you can withdraw your balance at any time to your bank account!"
        )}
      </div>
    </Modal>
  );
}

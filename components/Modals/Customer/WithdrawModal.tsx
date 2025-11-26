import { CheckIcon3 } from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import Axios from "@/utils/axios";
import { formatNumber } from "@/utils/functions";
import { message, ModalProps } from "antd";
import { useLocale, useTranslations }  from "next-intl";
import { useEffect, useState } from "react";
import Modal from "../../Customized/Modal";

interface WithdrawBalanceModalProps extends ModalProps {
  onDone: () => void;
}

export default function WithdrawBalanceModal({
  onDone,
  ...props
}: WithdrawBalanceModalProps) {
  const t = useTranslations("Dashboard");
  const lang = useLocale();
  const { customer, setCustomer } = useShared();

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleOk = () => setLoading(true);

  const handleWithdraw = async () => {
    const { data, error } = await Axios.post(
      "/api/v2/customer/withdraw-balance"
    ).then((res) => res.data);

    if (!!error) {
      message.error("SOMETHING_WRONG");
      return console.log(error);
    }

    if (data?.length) {
      setSuccess(true);
      setCustomer({ ...customer, BALANCE: 0 });
      message.success(`${t("Withdrawal successful!")}`);
      onDone();
    }

    setLoading(false);
  };

  useEffect(() => {
    if (loading) {
      handleWithdraw();
    }
  }, [loading]);

  if (success) {
    return (
      <Modal
        {...props}
        okType="primary"
        cancelButtonProps={{ className: "bg-secondary border-0" }}
        okButtonProps={{
          loading: loading,
          danger: true,
          className: "bg-[#369F17!important] hover:bg-[#369F17CC!important]",
        }}
        title={t("Withdrawal")}
        okText={t("Open balance sheet")}
        onOk={props.onCancel}
        cancelText={t("Close")}
      >
        <div className="flex flex-col items-center gap-[35px] justify-center">
          <CheckIcon3 />
          <div className="text-content text-20">
            {t("Withdrawal successful!")}
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      {...props}
      okType="primary"
      cancelButtonProps={{ className: "bg-secondary border-0" }}
      okButtonProps={{
        loading: loading,
        danger: true,
        className: "bg-[#B42318!important] hover:bg-[#B42318CC!important]",
      }}
      title="Withdrawal"
      okText={t("Withdraw")}
      onOk={handleOk}
    >
      <div className="mb-[20px] text-14 text-content">
        {t("Are you sure you want to withdraw your balance?")}
      </div>

      <div className="bg-white border border-[#EEF0F3] rounded-[8px]">
        <div className="h-[60px] px-[24px] border-b border-secondary flex items-center">
          <span className="text-16 font-semibold">{t("Balance")}</span>
        </div>

        <div className="px-[24px] pb-[16px] text-content">
          <div className="h-[44px] border-b border-[#EEF0F3] flex justify-between items-center">
            <span className="text-14">{t("Current balance")}</span>
            <span className="text-14 font-semibold">
              {formatNumber(customer.BALANCE, lang, true)} €
            </span>
          </div>
          <div className="min-h-[44px] mt-[10px] flex justify-between items-center">
            <span className="text-14 font-semibold">{t("Withdrawal")}</span>
            <span className="text-20 font-semibold">
              {formatNumber(customer.BALANCE, lang, true)} €
            </span>
          </div>
        </div>
      </div>

      <div className="mt-[20px] text-14 text-[#B42318]">
        {t("It can take up to 48 hours, until the payment arrives!")}
      </div>
    </Modal>
  );
}

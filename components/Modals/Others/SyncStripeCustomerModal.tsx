import Input from "@/components/Customized/Input";
import Axios from "@/utils/axios";
import { message, ModalProps } from "antd";
import { useEffect, useState } from "react";
import Modal from "../../Customized/Modal";
import { useTranslations } from "next-intl";

export default function SyncStripeCustomerModal({ ...props }: ModalProps) {
  const t = useTranslations("AdminCustomers.syncStripeCustomerModal");
  const [stripeId, setStripeId] = useState("");
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    let resp = await Axios.post("/api/admin/customer/sync-stripe-customer", {
      STRIPE_CUST_ID: stripeId,
    });

    setSyncing(false);
    if (resp.status == 200) {
      message.success(t("customerSyncedSuccess"));
      setStripeId("");
      // @ts-ignore
      props?.onCancel();
    } else {
      message.error(t("somethingWentWrong"));
    }
  };

  useEffect(() => {
    if (syncing) {
      handleSync();
    }
  }, [syncing]);

  return (
    <Modal
      {...props}
      title={
        <div className="flex items-center">
          <span>{t("title")}</span>
        </div>
      }
      okButtonProps={{
        className: "bg-primary",
        disabled: stripeId?.length < 10,
        loading: syncing,
      }}
      cancelButtonProps={{ disabled: syncing }}
      onOk={() => {
        setSyncing(true);
      }}
      onCancel={() => {
        setStripeId("");
        // @ts-ignore
        props?.onCancel();
      }}
      okText={t("sync")}
      cancelText={t("cancel")}
      maskClosable={false}
    >
      <div className="mb-1.5 text-16 font-medium">{t("stripeCustomerId")}</div>
      <Input
        value={stripeId}
        onChange={(e) => setStripeId(e.target.value)}
        placeholder="cus_xxxxxxxxxx"
      />
    </Modal>
  );
}

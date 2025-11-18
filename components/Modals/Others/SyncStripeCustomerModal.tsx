import Input from "@/components/Customized/Input";
import Axios from "@/utils/axios";
import { message, ModalProps } from "antd";
import { useEffect, useState } from "react";
import Modal from "../../Customized/Modal";

export default function SyncStripeCustomerModal({ ...props }: ModalProps) {
  const [stripeId, setStripeId] = useState("");
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    let resp = await Axios.post("/api/admin/customer/sync-stripe-customer", {
      STRIPE_CUST_ID: stripeId,
    });

    setSyncing(false);
    if (resp.status == 200) {
      message.success("Customer sycned successfully!");
      setStripeId("");
      // @ts-ignore
      props?.onCancel();
    } else {
      message.error("Something went wrong!");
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
          <span>Sync Stripe Customer</span>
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
      okText="Sync"
      cancelText="Cancel"
      maskClosable={false}
    >
      <div className="mb-1.5 text-16 font-medium">Stripe Customer ID</div>
      <Input
        value={stripeId}
        onChange={(e) => setStripeId(e.target.value)}
        placeholder="cus_xxxxxxxxxx"
      />
    </Modal>
  );
}

import { IFulfillment } from "@/types/order";
import Axios from "@/utils/axios";
import { message } from "antd";
import { cn } from "@/utils/cn";
import { ModalProps } from "flowbite-react";
import { useEffect, useState } from "react";
import FormButton from "../../Customized/FormButton";
import PopupModal from "../Others/PopupModal";

interface ProceedOrderModalProps extends ModalProps {
  order: IFulfillment;
  onDone: (order: IFulfillment, refresh: boolean) => void;
}
export default function ProceedOrderModal({
  order,
  onDone,
  ...props
}: ProceedOrderModalProps) {
  const [submitting, setSubmitting] = useState(false);

  const handleProceed = async () => {
    let { error } = await (
      await Axios.post("/api/admin/order/proceed", {
        orderId: order.ORDER_ID,
        detailId: order.DETAIL_ID,
      })
    ).data;

    if (!!error) {
      console.log(error);
      return message.error(error.message);
    }

    message.success("Order Proceeded successfully!");

    if (!order.IS_FORENLINK && !order.IS_COMMUNITY_MENTIONS) {
      try {
        const asanaTaskRes = await Axios.post("/api/asana/update-task", {
          FULFILLMENT_ID: order.DETAIL_ID,
          STATUS: "PROCEEDING",
          TYPE: order.IS_LINK_PACKAGE ? "LINKPAKETE" : "CONTENTLINKS",
        });

        if (!!asanaTaskRes?.data?.gid) {
          message.success("Synced with Asana successfully!");
        }
      } catch (asanaErr) {
        // Don't fail the whole flow if Asana sync fails
        console.error("Asana sync failed:", asanaErr);
        // Optionally show a non-blocking warning
      }
    }

    setSubmitting(false);
    // @ts-ignore
    props?.onClose();
    onDone({ ...order, STATUS: "PROCEEDING" }, true);
  };

  useEffect(() => {
    if (submitting) {
      handleProceed();
    }
  }, [submitting]);

  return (
    <PopupModal
      open={props?.show}
      onClose={props.onClose}
      className="max-w-[400px!important]"
      noDivider
      header={<div className={cn("text-18 font-semibold ")}>Proceed Order</div>}
    >
      <div className="mt-5 text-14 text-gray-600">
        Are you sure you want to proceed order? Only proceed order if Publisher
        accepted order!
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4">
        <button
          type="button"
          onClick={props.onClose}
          className="h-[45px] text-16 w-full font-semibold rounded-lg flex justify-center items-center bg-white text-gray-700 border border-[#D0D5DD] shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
        >
          Close
        </button>
        <FormButton
          type="submit"
          disabled={order.TEXT_APPROVAL && !order.TEXT_APPROVED}
          className={cn(
            "h-[45px] text-16 w-full font-semibold rounded-lg flex justify-center items-center bg-primary text-white",
            {
              "opacity-60": order.TEXT_APPROVAL && !order.TEXT_APPROVED,
            }
          )}
          loading={submitting}
          onClick={() => {
            if (order.TEXT_APPROVAL && !order.TEXT_APPROVED) return;
            setSubmitting(true);
          }}
        >
          Proceed order!
        </FormButton>
      </div>
    </PopupModal>
  );
}

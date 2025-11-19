import { IFulfillment } from "@/types/order";
import Axios from "@/utils/axios";
import { message } from "antd";
import { cn } from "@/utils/cn";
import { Modal, ModalProps } from "flowbite-react";
import { useEffect, useState } from "react";
import FormButton from "../../Customized/FormButton";
import PopupModal from "../Others/PopupModal";

interface UndoDeliveryModalProps extends ModalProps {
  order: IFulfillment;
  onDone: (order: IFulfillment) => void;
}
export default function UndoDeliveryModal({
  order,
  onDone,
  ...props
}: UndoDeliveryModalProps) {
  const [submitting, setSubmitting] = useState(false);

  const handleProceed = async () => {
    let { error } = await (
      await Axios.post("/api/admin/order/undo-fulfillment", {
        detailId: order.DETAIL_ID,
      })
    ).data;

    if (!!error) {
      console.log(error);
      return message.error(error.message);
    }

    message.success("Order Undelivered successfully!");

    if (!order.IS_FORENLINK) {
      try {
        const asanaTaskRes = await Axios.post("/api/asana/update-task", {
          FULFILLMENT_ID: order.DETAIL_ID,
          STATUS: "PROCEEDING",
          ORDER_BACKLINK: "",
          TYPE: order.IS_LINK_PACKAGE ? "LINKPAKETE" : "CONTENTLINKS",
        });

        if (!!asanaTaskRes.data?.gid) {
          message.success("Synced with Asana successfully!");
        } else {
          message.error("Asana task created but response was invalid.");
        }
      } catch (error) {
        console.error("Error syncing with Asana:", error);
        message.error("Failed to sync with Asana. Please try again.");
      }
    }

    setSubmitting(false);
    // @ts-ignore
    props?.onClose();
    onDone({ ...order, STATUS: "PROCEEDING" });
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
      header={
        <div className={cn("text-18 font-semibold ")}>Undo Delivery</div>
      }
    >
      <div className="mt-5 text-14 text-gray-600">
        Are you sure you want to undo the delivery of this order? Please note
        that this action cannot be undone!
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
          className="h-[45px] text-16 w-full font-semibold rounded-lg flex justify-center items-center bg-red-500 text-white "
          loading={submitting}
          onClick={() => setSubmitting(true)}
        >
          Undo delivery!
        </FormButton>
      </div>
    </PopupModal>
  );

  return (
    <Modal
      {...props}
      theme={{
        content: {
          base: cn("w-full max-w-[400px]"),
        },
      }}
    >
      <Modal.Header className="pb-0 pt-5 px-5 border-b-0"></Modal.Header>

      <Modal.Body className="pt-5 px-5"> </Modal.Body>
    </Modal>
  );
}

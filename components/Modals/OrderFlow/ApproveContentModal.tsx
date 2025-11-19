import { IFulfillment } from "@/types/order";
import Axios from "@/utils/axios";
import { message } from "antd";
import { cn } from "@/utils/cn";
import { ModalProps } from "flowbite-react";
import { useEffect, useState } from "react";
import FormButton from "../../Customized/FormButton";
import Input from "../../Customized/Input";
import PopupModal from "../Others/PopupModal";

interface ApproveContentModalProps extends ModalProps {
  order: IFulfillment;
  onDone: (order: IFulfillment) => void;
}
export default function ApproveContentModal({
  order,
  onDone,
  ...props
}: ApproveContentModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [canProceed, setCanProceed] = useState(false);
  const [docLink, setDocLink] = useState("");

  const handleProceed = async () => {
    let { error } = await (
      await Axios.post("/api/admin/order/send-content-approval", {
        orderId: order.ORDER_ID,
        detailId: order.DETAIL_ID,
        TEXT_APPROVAL_LINK: docLink,
      })
    ).data;

    if (!!error) {
      console.log(error);
      return message.error(error.message);
    }

    message.success("Content sent successfully!");

    setCanProceed(false);
    setDocLink("");
    setSubmitting(false);
    // @ts-ignore
    props?.onClose();
    onDone({ ...order, TEXT_APPROVAL_LINK: docLink });
  };

  useEffect(() => {
    if (submitting) {
      handleProceed();
    }
  }, [submitting]);

  useEffect(() => {
    let regex =
      /^(?:(?:https?|ftp):\/\/)?(?:(?!(?:10|127)(?:\.\d{1,3}){3})(?!(?:169\.254|192\.168)(?:\.\d{1,3}){2})(?!172\.(?:1[6-9]|2\d|3[0-1])(?:\.\d{1,3}){2})(?:[1-9]\d?|1\d\d|2[01]\d|22[0-3])(?:\.(?:1?\d{1,2}|2[0-4]\d|25[0-5])){2}(?:\.(?:[1-9]\d?|1\d\d|2[0-4]\d|25[0-4]))|(?:(?:[a-z\u00a1-\uffff0-9]-*)*[a-z\u00a1-\uffff0-9]+)(?:\.(?:[a-z\u00a1-\uffff0-9]-*)*[a-z\u00a1-\uffff0-9]+)*(?:\.(?:[a-z\u00a1-\uffff]{2,})).?)(?::\d{2,5})?(?:[/?#]\S*)?$/i;
    setCanProceed(regex.test(docLink?.trim() as string));
  }, [docLink]);

  return (
    <PopupModal
      open={props?.show}
      onClose={props.onClose}
      className="max-w-[400px!important]"
      noDivider
      header={
        <div className={cn("text-18 font-semibold ")}>Content Approval</div>
      }
    >
      <>
        <div className="mt-5 text-14 text-gray-600">
          <span className="font-medium">Send text for approval</span>
          <br />
          Enter the URL to the Google Docs text and click proceed for the
          customer to approve the content.
        </div>
        <Input
          placeholder="Google Doc Link"
          className="mt-5 text-14"
          value={docLink}
          onChange={(e) => setDocLink(e.target.value)}
        />
      </>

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
          disabled={order.TEXT_APPROVAL && !canProceed}
          className={cn(
            "h-[45px] text-16 w-full font-semibold rounded-lg flex justify-center items-center bg-primary text-white",
            {
              "opacity-60": order.TEXT_APPROVAL && !canProceed,
            }
          )}
          loading={submitting}
          onClick={() => {
            if (order.TEXT_APPROVAL && !canProceed) return;
            setSubmitting(true);
          }}
        >
          Send
        </FormButton>
      </div>
    </PopupModal>
  );
}

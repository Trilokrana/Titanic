import { IFulfillment } from "@/types/order";
import { truncate } from "@/utils/functions";
import clsx from "clsx";
import { ModalProps } from "flowbite-react";
import { Inter } from "next/font/google";
import CopyInput from "../../Customized/CopyInput";
import PopupModal from "../Others/PopupModal";

const inter = Inter({ subsets: ["latin"] });

interface CompleteOrderModalProps extends ModalProps {
  order: IFulfillment;
  onCustomizeComplete: (updatedOrder: IFulfillment) => void;
}

export default function CompleteOrderModal({
  order,
  onCustomizeComplete,
  ...props
}: CompleteOrderModalProps) {
  if (!props?.show) {
    return null;
  }

  return (
    <PopupModal
      open={props?.show}
      onClose={props.onClose}
      header={
        <div className={clsx("text-18 font-semibold ")}>Order Details</div>
      }
    >
      <div className="grid grid-cols-1 gap-x-5">
        {order.ORDER_BACKLINK?.length && (
          <>
            <div>
              <div className="mb-2 block">
                <label htmlFor="TARGET_LINK" className="text-16 font-medium">
                  Backlink
                </label>
              </div>
              <CopyInput
                type="text"
                disabled
                id="TARGET_LINK"
                name="TARGET_LINK"
                value={order.ORDER_BACKLINK}
                placeholder="Target link"
                className="py-2.5 w-full rounded-md bg-secondary border-0 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
              />
            </div>
            <hr className="mt-8 mb-6" />
          </>
        )}

        {order.FILES?.length ? (
          <div className="mb-5">
            <div className="mb-2 block">
              <label htmlFor="A_DDITIONAL_INFORMATION" className="text-16">
                Uploaded Files
              </label>
            </div>
            <div className="grid grid-cols-1 gap-5">
              {order.FILES?.map((file, index) => (
                <CopyInput
                  key={index}
                  type="text"
                  disabled
                  value={truncate(file, 40)}
                  className="py-2.5 w-full rounded-md bg-secondary border-0 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
                />
              ))}
            </div>
          </div>
        ) : (
          <></>
        )}

        <div
          className={clsx({
            "mb-5": order.IS_FORENLINK,
          })}
        >
          <div className="mb-2 block">
            <label htmlFor="TARGET_LINK" className="text-16">
              Target Link
            </label>
          </div>
          <CopyInput
            type="text"
            disabled
            id="TARGET_LINK"
            name="TARGET_LINK"
            value={order.TARGET_LINK}
            placeholder="Target link"
            className="py-2.5 w-full rounded-md bg-secondary border-0 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
          />
        </div>

        <div
          className={clsx("mt-5", {
            hidden: order.IS_FORENLINK,
          })}
        >
          <div className="mb-2 block">
            <label htmlFor="ANCHOR_TEXT" className="text-16">
              Anchor Text
            </label>
          </div>
          <CopyInput
            type="text"
            disabled
            id="ANCHOR_TEXT"
            name="ANCHOR_TEXT"
            value={order.ANCHOR_TEXT}
            placeholder="Anchor text"
            className="py-2.5 w-full rounded-md bg-secondary border-0 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
          />
        </div>

        <div
          className={clsx("mt-5", {
            hidden: order.IS_FORENLINK || order.IS_LINK_PACKAGE,
          })}
        >
          <div className="mb-2 block">
            <label htmlFor="ARTICLE_HEADLINE" className="text-16">
              Article Headline or Topic
            </label>
          </div>
          <CopyInput
            type="text"
            disabled
            id="ARTICLE_HEADLINE"
            name="ARTICLE_HEADLINE"
            value={order.ARTICLE_HEADLINE}
            placeholder="Headline or topic"
            className="py-2.5 w-full rounded-md bg-secondary border-0 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
          />
        </div>

        <div
          className={clsx("mt-5", {
            hidden: order.IS_FORENLINK,
          })}
        >
          <div className="mb-2 block">
            <label htmlFor="A_DDITIONAL_INFORMATION" className="text-16">
              Additional Information
            </label>
          </div>
          <CopyInput
            tag="textarea"
            //   @ts-ignore
            rows={3}
            disabled
            id="A_DDITIONAL_INFORMATION"
            name="A_DDITIONAL_INFORMATION"
            value={order.ADDITIONAL_INFORMATION}
            placeholder="Additional Information"
            className="py-2.5 w-full rounded-md bg-secondary border-0 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
          />
        </div>
      </div>
    </PopupModal>
  );
}

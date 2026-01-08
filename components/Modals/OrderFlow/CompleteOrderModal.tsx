import { IFulfillment } from "@/types/order";
import { truncate } from "@/utils/functions";
import { cn } from "@/utils/cn";
import { ModalProps } from "antd";
import { Inter } from "next/font/google";
import CopyInput from "../../Customized/CopyInput";
import PopupModal from "../Others/PopupModal";
import clsx from "clsx";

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
  if (!props?.open) {
    return null;
  }

  return (
    <PopupModal
      open={props?.open}
      onCancel={props.onCancel}
      header={<div className={cn("text-18 font-semibold ")}>Order Details</div>}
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
          className={cn({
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
          className={cn("mt-5", {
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
          className={cn("mt-5", {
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
            hidden: !order.IS_COMMUNITY_MENTIONS && !order.IS_BRAND_MENTIONS,
          })}
        >
          <div className="mb-2 block">
            <label htmlFor="KEY_MESSAGES" className="text-16">
              Key Messages
            </label>
          </div>
          <CopyInput
            type="text"
            disabled
            id="KEY_MESSAGES"
            name="KEY_MESSAGES"
            value={order.KEY_MESSAGES}
            placeholder="Key messages"
            className="py-2.5 w-full rounded-md bg-secondary border-0 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
          />
        </div>

        <div
          className={clsx("mt-5", {
            hidden: !order.IS_BRAND_MENTIONS,
          })}
        >
          <div className="mb-2 block">
            <label htmlFor="PRODUCT_SERVICE" className="text-16">
              Product/Service
            </label>
          </div>
          <CopyInput
            type="text"
            disabled
            id="PRODUCT_SERVICE"
            name="PRODUCT_SERVICE"
            value={order.PRODUCT_SERVICE}
            placeholder="Product/Service"
            className="py-2.5 w-full rounded-md bg-secondary border-0 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
          />
        </div>

        <div
          className={clsx("mt-5", {
            hidden: !order.IS_BRAND_MENTIONS,
          })}
        >
          <div className="mb-2 block">
            <label htmlFor="TARGET_AUDIENCE" className="text-16">
              Target Audience
            </label>
          </div>
          <CopyInput
            type="text"
            disabled
            id="TARGET_AUDIENCE"
            name="TARGET_AUDIENCE"
            value={order.TARGET_AUDIENCE}
            placeholder="Target Audience"
            className="py-2.5 w-full rounded-md bg-secondary border-0 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
          />
        </div>

        <div
          className={cn("mt-5", {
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

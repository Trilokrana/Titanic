import { truncate } from "@/utils/functions";
import { cn } from "@/utils/cn";
import { ModalProps } from "flowbite-react";
import { Inter } from "next/font/google";
import CopyInput from "../../Customized/CopyInput";
import PopupModal from "../Others/PopupModal";
import { IDisavowOrder } from "@/types/disavow";
import FileDownloadButton from "@/components/Others/FileDownloadButton";

const inter = Inter({ subsets: ["latin"] });

interface DisavowOrderDetailsModalProps extends ModalProps {
  order: IDisavowOrder;
}

export default function DisavowOrderDetailsModal({
  order,
  ...props
}: DisavowOrderDetailsModalProps) {
  if (!props?.show) {
    return null;
  }

  return (
    <PopupModal
      open={props?.show}
      onClose={props.onClose}
      header={
        <div className={cn("text-18 font-semibold ")}>Order Details</div>
      }
    >
      <div className="grid grid-cols-1 gap-5">
        {order.FILE_LINK?.length && (
          <>
            <div>
              <div className="mb-2 block">
                <label htmlFor="FILE_LINK" className="text-16 font-medium">
                  File Link
                </label>
              </div>
              <div className="flex items-center gap-3">
                <CopyInput
                  type="text"
                  disabled
                  id="FILE_LINK"
                  name="FILE_LINK"
                  value={truncate(order.FILE_LINK, 50)}
                  placeholder="Target link"
                  className="py-2.5 w-full rounded-md bg-secondary border-0 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
                />
                {order.FILE_LINK && (
                  <FileDownloadButton
                    fileLink={order.FILE_LINK}
                    fileName={`${order.ID}-DISAVOW.txt`}
                    className="h-[44px] w-[44px] min-w-[44px] rounded-md bg-secondary border-0"
                  />
                )}
              </div>
            </div>
            <hr className="mt-8 mb-6" />
          </>
        )}

        <div>
          <div className="mb-2 block">
            <label htmlFor="RD_LINK" className="text-16">
              RD Link
            </label>
          </div>

          <div className="flex items-center gap-3">
            <CopyInput
              type="text"
              disabled
              id="RD_LINK"
              name="RD_LINK"
              value={truncate(order.RD_LINK, 40)}
              placeholder="RD link"
              className="py-2.5 w-full rounded-md bg-secondary border-0 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
            />
            {order.RD_LINK && (
              <FileDownloadButton
                fileLink={order.RD_LINK}
                fileName={`${order.ID}-RD.${
                  order.RD_LINK?.split("/")
                    ?.find((i) => i?.includes(order.ID))
                    ?.split(".")[1] ?? "csv"
                }`}
                className="h-[44px] w-[44px] min-w-[44px] rounded-md bg-secondary border-0"
              />
            )}
          </div>
        </div>

        <div>
          <div className="mb-2 block">
            <label htmlFor="DOMAIN" className="text-16">
              Domain
            </label>
          </div>
          <CopyInput
            type="text"
            disabled
            id="DOMAIN"
            name="DOMAIN"
            value={order.DOMAIN}
            placeholder="Domain"
            className="py-2.5 w-full rounded-md bg-secondary border-0 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
          />
        </div>

        <div>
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

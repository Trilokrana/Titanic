import { truncate } from "@/utils/functions";
import { cn } from "@/utils/cn";
import { ModalProps } from "flowbite-react";
import { Inter } from "next/font/google";
import CopyInput from "../../Customized/CopyInput";
import PopupModal from "../Others/PopupModal";
import FileDownloadButton from "@/components/Others/FileDownloadButton";
import { IPressReleaseOrder } from "@/types/press-release";
import { Collapse } from "antd";

const inter = Inter({ subsets: ["latin"] });

interface PressReleaseOrderDetailsModalProps extends ModalProps {
  order: IPressReleaseOrder;
}

export default function PressReleaseOrderDetailsModal({
  order,
  ...props
}: PressReleaseOrderDetailsModalProps) {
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
      <Collapse defaultActiveKey={["3"]}>
        <Collapse.Panel header="Order Information" key="3">
          {[
            "LINK_TARGET",
            "ANCHOR_TEXT",
            "TYPE",
            "TOPIC",
            "LANGUAGE",
            "TITLE",
            "YOUTUBE_VIDEO",
            "NOTES",
          ].map((key) => (
            <div key={key} className="mb-4">
              <label className="text-14 font-medium">
                {key.replace("_", " ")}
              </label>
              <CopyInput
                type="text"
                disabled
                // @ts-ignore
                value={order[key] || "-"}
                className="py-2.5 w-full rounded-md bg-secondary border-0"
              />
            </div>
          ))}
        </Collapse.Panel>

        <Collapse.Panel header="Company Details" key="1">
          {[
            "COMPANY_NAME",
            "COMPANY_FNAME",
            "COMPANY_LNAME",
            "COMPANY_ADDRESS",
            "COMPANY_POSTAL_CODE",
            "COMPANY_CITY",
            "COMPANY_COUNTRY",
            "COMPANY_EMAIL",
            "COMPANY_WEBSITE",
            "COMPANY_DESCRIPTION",
          ].map((key) => (
            <div key={key} className="mb-4">
              <label className="text-14 font-medium">
                {key.replace("_", " ")}
              </label>
              <CopyInput
                type="text"
                disabled
                // @ts-ignore
                value={order[key] || "-"}
                className="py-2.5 w-full rounded-md bg-secondary border-0"
              />
            </div>
          ))}
        </Collapse.Panel>

        <Collapse.Panel header="Press Contact Details" key="2">
          {[
            "PC_COMPANY",
            "PC_FNAME",
            "PC_LNAME",
            "PC_ADDRESS",
            "PC_POSTAL_CODE",
            "PC_CITY",
            "PC_COUNTRY",
            "PC_EMAIL",
            "IMAGE",
          ].map((key) => (
            <div key={key} className="mb-4">
              <label className="text-14 font-medium">
                {key.replace("_", " ")}
              </label>
              <CopyInput
                type="text"
                disabled
                // @ts-ignore
                value={order[key] || "-"}
                className="py-2.5 w-full rounded-md bg-secondary border-0"
              />
            </div>
          ))}
        </Collapse.Panel>
      </Collapse>
    </PopupModal>
  );
}

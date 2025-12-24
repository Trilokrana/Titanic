import React, { useEffect, useState } from "react";
import { ModalProps } from "flowbite-react";
import { cn } from "@/utils/cn";
import { ICustomerAdmin as ICustomer } from "@/types/customer";
import { CopyIcon, EuroCircleIcon, LinkIcon } from "@/components/Icons";
import PopupModal from "../Others/PopupModal";
import Axios from "@/utils/axios";
import Button from "@/components/Customized/Button";
import copy from "copy-to-clipboard";
import { useMessage } from "@/hooks/useMessage";

interface LoginLinkModalProps extends ModalProps {
  customer: ICustomer;
}

export default function LoginLinkModal({
  customer,
  ...props
}: LoginLinkModalProps) {
  const message = useMessage();
  const [loginLink, setLoginLink] = useState("");
  const [loading, setLoading] = useState(false);
  const message = useMessage();
  const handleGenerate = async () => {
    // Axios call
    try {
      setLoading(true);
      const res = await Axios.post(`/api/admin/generate-login-link`, {
        email: customer.EMAIL,
      });
      setLoginLink(res.data.link);
      message.success("Link generated successfully!");
      // @ts-ignore
      //   props?.onClose();
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <PopupModal
      width={"500px"}
      open={props?.show}
      onClose={props.onClose}
      header={
        <div className="flex items-center gap-3">
          <div className="p-2 border rounded-lg">
            <LinkIcon className="stroke-content" />
          </div>
          <div>
            <div className={cn("text-18 font-semibold text-gray-900")}>
              Create login link
            </div>
            <div className="text-14 text-gray-600 whitespace-nowrap">
              Genereate a magic login link
            </div>
          </div>
        </div>
      }  
      footer={null}
    >
      <div className="text-16 leading-24 space-y-4">
        {loginLink ? (
          <>
            <div className="text-sm flex justify-between items-center">
              <div className="font-semibold">
                *Please open this link in a private window
              </div>
              <Button
                onClick={() => {
                  copy(loginLink);
                  message.success("Link copied to clipboard!");
                }}
                type="link"
                className="h-[10px] !w-[10px] !p-0"
                icon={
                  <CopyIcon className="stroke-[1px] h-[12px] w-[12px] stroke-[#156EF6]" />
                }
              />
            </div>
            <div className="text-sm">{loginLink}</div>
          </>
        ) : (
          <Button
            className="h-[40px]"
            type="primary"
            loading={loading}
            onClick={handleGenerate}
          >
            Generate Link
          </Button>
        )}
      </div>
    </PopupModal>
  );
}

import { OrdersColorfulIcon, UploadIcon, XIcon } from "@/components/Icons";
import Axios from "@/utils/axios";
import { papaPromise } from "@/utils/functions";
import { Input, Upload, UploadProps, message } from "antd";
import { cn } from "@/utils/cn";
import { ModalProps } from "antd";;
import { useTranslations } from "next-intl";
import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import styled from "styled-components";
import FormButton from "../../Customized/FormButton";
import DrawerModal from "../Others/DrawerModal";
const { Dragger } = Upload;

const CustomDragger = styled(Dragger)`
  & .ant-upload {
    border: none !important;
    background: none !important;
  }
`;

const defaultPastedPlaceholder = `domain1.de\ndomain2.de\nusw.`;

interface AddLinkProfileModalProps extends ModalProps {
  onSuccess: () => void;
}

export default function AddLinkProfileModal({
  onSuccess,
  ...props
}: AddLinkProfileModalProps) {
  const t = useTranslations("Dashboard");
  const searchParams = useSearchParams();
  const { project: projectId } = useParams();

  const [submitting, setSubmitting] = useState(false);
  const [activeOption, setActiveOption] = useState<null | number>(null);
  const [pastedInput, setPastedInput] = useState(defaultPastedPlaceholder);
  const [csvData, setCsvData] = useState<string[]>([]);
  const [pastedData, setPastedData] = useState<string[]>([]);

  const handlePastedINputChange = (e: any) => {
    let val = e.target.value;

    if (val.length) {
      setPastedInput(val);
      setPastedData(val.split("\n"));
      setActiveOption(2);
    } else {
      setPastedInput(defaultPastedPlaceholder);
      setPastedData([]);
      setActiveOption(null);
    }
  };

  const UploadInputProps = (callback: (v: any) => void) => {
    let props: UploadProps = {
      name: "FILES",
      multiple: false,
      accept: ".CSV",
      // @ts-ignore
      customRequest: ({ onSuccess }) => onSuccess("ok"),
      beforeUpload: async (file) => {
        let returnVal: any = true;

        let results: any = await papaPromise(file);

        if (results.meta.fields?.includes("A") && results?.data?.length) {
          let arr = results.data?.map((i: any) => i?.A);
          setCsvData(arr);
          setActiveOption(1);
        } else {
          returnVal = Upload.LIST_IGNORE;
          message.error(`${t("INVALID_CSV_UPLOAD")}`);
        }

        return returnVal;
      },
      onRemove: () => {
        setCsvData([]);
        setActiveOption(null);
      },
    };
    return props;
  };

  const uploadLinkProfile = async () => {
    try {
      const response = await Axios.post("/api/projects/add-linkprofiles", {
        DOMAINS: [...csvData, ...pastedData],
        PROJECT: projectId,
      });

      // Extract data from the response
      const { error } = response.data;

      if (error) {
        console.error("API error:", error); // Log for debugging
        return message.error(error.message || "An unexpected error occurred.");
      }

      // Handle success
      message.success(t("LINK_PROFILE_ADDED"));
      setSubmitting(false);
      setActiveOption(null);
      setPastedInput(defaultPastedPlaceholder);
      setCsvData([]);
      setPastedData([]);
      onSuccess();
      // @ts-ignore
      props?.onCancel();
    } catch (err: any) {
      message.error(
        err.response?.data?.message ||
          "An unexpected error occurred. Please try again later."
      );
      setSubmitting(false); // Reset submitting state
    }
  };

  useEffect(() => {
    if (submitting && !!activeOption) {
      uploadLinkProfile();
    }
  }, [submitting]);

  return (
    <DrawerModal open={props.open} onClose={props.onCancel as any}>
      <article className="relative flex h-full w-full max-w-[695px] flex-col overflow-y-auto rounded-md bg-white px-10 py-8 pb-10">
        <header className="flex items-center">
          <OrdersColorfulIcon className="h-[40px] w-[40px]" />

          <div className="text-content ml-5 flex-1 font-semibold">
            <div className="text-20 leading-[30px]">
              {t("Upload link profile")}
            </div>
          </div>

          <button
            onClick={props.onCancel}
            className="text-content text-16 bg-secondary flex h-[32px] w-[32px] items-center justify-center rounded-md font-medium hover:opacity-70"
          >
            <XIcon className="text-primary h-[16px] w-[16px]" />
          </button>
        </header>

        <hr className="border-secondary mt-6 h-[1px]" />

        <div className="mt-5 text-[15px] leading-20 font-normal text-gray-700">
          <span className="font-medium">
            {t("Option 1: Upload link profile")}
          </span>
          <br />
          <span>{t("Option 1 Description")}</span>

          <CustomDragger
            // {...UploadInputProps((v) => setFieldValue("FILES", v))}
            {...UploadInputProps((v) => {})}
            disabled={activeOption === 2}
            name="FILES"
            className={cn(
              "mt-5 flex min-h-[125px] flex-col items-center justify-center rounded-lg border border-gray-200 px-[24px] py-[16px]",
              {
                "bg-secondary opacity-80": activeOption === 2,
              }
            )}
          >
            <div className="flex flex-col items-center">
              <div className="mb-[12px] flex h-[40px] w-[40px] items-center justify-between rounded-lg border border-gray-200 p-[10px] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]">
                <UploadIcon />
              </div>

              <div className="text-14 text-content">
                <span className="text-primary font-medium">
                  {t("Select document")}
                </span>{" "}
                {t("or drop here")}
              </div>
              <div className="text-14 text-content">.CSV</div>
            </div>
          </CustomDragger>
        </div>

        <div className="mt-10 text-[15px] leading-20 font-normal text-gray-700">
          <span className="font-medium">{t("Option 2: Copy & Paste")}</span>
          <br />
          <span>{t("Option 2 Description")}</span>

          <Input.TextArea
            rows={5}
            value={pastedInput}
            disabled={activeOption === 1}
            onChange={handlePastedINputChange}
            className="border-outline-2 mt-5 min-h-[44px] w-full rounded-lg border border-1 px-[14px] text-[15px] text-gray-500 focus:border-gray-500"
            onFocus={() => {
              if (pastedInput === defaultPastedPlaceholder) {
                setPastedInput("");
              }
            }}
            onBlur={() => {
              if (pastedInput === "") {
                setPastedInput(defaultPastedPlaceholder);
              }
            }}
          />
        </div>

        <hr className="border-secondary mt-5 mb-10 h-[1px]" />

        <div className="grid w-full grid-cols-2 gap-3">
          <button
            type="button"
            // disabled={isSubmitting}
            onClick={props.onCancel}
            className="bg-secondary h-[40px] min-h-[40px] w-full flex-1 rounded-md text-[15px] font-normal text-[#667085]! hover:opacity-70 "
          >
            {t("Cancel")}
          </button>
          <FormButton
            disabled={activeOption === null}
            className="h-[40px] min-h-[40px] w-full flex-1 rounded-md bg-[#4BC34B] text-[15px] font-semibold text-white! hover:opacity-70"
            loading={submitting}
            onClick={() => setSubmitting(true)}
          >
            {t("Upload link profile!")}
          </FormButton>
        </div>
      </article>
    </DrawerModal>
  );
}

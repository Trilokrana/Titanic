import { OrdersColorfulIcon, UploadIcon, XIcon } from "@/components/Icons";
import Axios from "@/utils/axios";
import { papaPromise } from "@/utils/functions";
import { Input, Upload, UploadProps, message } from "antd";
import clsx from "clsx";
import { ModalProps } from "flowbite-react";
import useTranslation from "next-translate/useTranslation";
import { useSearchParams } from "next/navigation";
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
  const { t } = useTranslation("global");
  const { get } = useSearchParams();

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
        PROJECT: get("project"),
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
      props?.onClose();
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
    <DrawerModal open={props.show} onClose={props.onClose}>
      <article className="py-8 px-10 bg-white rounded-md relative w-full max-w-[695px] pb-10 flex flex-col overflow-y-auto h-full">
        <header className="flex items-center">
          <OrdersColorfulIcon className="h-[40px] w-[40px]" />

          <div className="flex-1 ml-5 font-semibold text-content">
            <div className="text-20 leading-[30px]">
              {t("Upload link profile")}
            </div>
          </div>

          <button
            onClick={props.onClose}
            className="h-[32px] w-[32px] rounded-md flex justify-center items-center text-content text-16 font-medium bg-secondary hover:opacity-70"
          >
            <XIcon className="h-[16px] w-[16px] text-primary" />
          </button>
        </header>

        <hr className="h-[1px] mt-6 border-secondary" />

        <div className="text-[15px] leading-20 mt-5 text-gray-700 font-normal">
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
            className={clsx(
              "mt-5 py-[16px] px-[24px] min-h-[125px] flex flex-col justify-center items-center border border-gray-200 rounded-lg",
              {
                "bg-secondary opacity-80": activeOption === 2,
              }
            )}
          >
            <div className="flex flex-col items-center">
              <div className="h-[40px] w-[40px] p-[10px] mb-[12px] rounded-lg border border-gray-200 shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)] flex items-center justify-between">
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

        <div className="text-[15px] leading-20 mt-10 text-gray-700 font-normal">
          <span className="font-medium">{t("Option 2: Copy & Paste")}</span>
          <br />
          <span>{t("Option 2 Description")}</span>

          <Input.TextArea
            rows={5}
            value={pastedInput}
            disabled={activeOption === 1}
            onChange={handlePastedINputChange}
            className="mt-5 min-h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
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

        <hr className="h-[1px] mt-5 mb-10 border-secondary" />

        <div className="w-full grid grid-cols-2 gap-3">
          <button
            type="button"
            // disabled={isSubmitting}
            onClick={props.onClose}
            className="text-[15px] w-full min-h-[40px] h-[40px] flex-1 bg-secondary text-[#667085] font-normal rounded-md hover:opacity-70"
          >
            {t("Cancel")}
          </button>

          <FormButton
            disabled={activeOption === null}
            className="text-[15px] w-full min-h-[40px] h-[40px] flex-1 bg-[#4BC34B] font-semibold rounded-md text-white hover:opacity-70"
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

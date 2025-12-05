"use client";
import Axios from "@/utils/axios";
import { DOMAIN_REGEX } from "@/utils/regex";

import { ModalProps } from "antd";
import { useMessage } from "@/hooks/useMessage";
import { cn } from "@/utils/cn";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import Input from "../../Customized/Input";
import Modal from "../../Customized/Modal";

interface CreateProjectModalProps extends ModalProps {
  onCreate: () => void;
}

export default function CreateProjectModal({
  onCreate,
  ...props
}: CreateProjectModalProps) {
  const t = useTranslations("Projects");
  const message = useMessage();

  const [inputValue, setInputValue] = useState("");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState(false);

  const handleInputChange = (e: any) => {
    let val = e.target.value;
    setInputValue(val);

    if (error?.length) {
      validateDomain();
    }
  };

  const handleCreate = async () => {
    if (validateDomain()) {
      let dataToSend = {
        DOMAIN: inputValue,
      };

      let { error } = await (
        await Axios.post("/api/projects/create", dataToSend)
      ).data;

      if (!!error) {
        console.log(error);
        return message.error(error.message);
      }
      onCreate();
      setCreated(true);
      // @ts-ignore
      props?.onCancel();
      setInputValue("");
      setError("");
      setCreating(false);
      message.success(`${t("PROJECT_CREATED")}`);
    }
  };

  const validateDomain = () => {
    let isValid = DOMAIN_REGEX.test(inputValue);
    if (!isValid) {
      setError("Invalid URL");
    } else {
      setError("");
    }
    return isValid;
  };

  useEffect(() => {
    if (creating) {
      handleCreate();
    }
  }, [creating]);

  return (
    <Modal
      {...props}
      className={cn("opacity-100!", props.className)}
      onCancel={() => {
        setCreated(false);
        //@ts-ignore
        props?.onCancel();
      }}
      okType="primary"
      cancelButtonProps={{
        className: cn("bg-[#F0F4F8] border-0", {
          // "max-w-[270px] mx-auto": created,
        }),
      }}
      okButtonProps={{
        // hidden: created,
        disabled: !!error.length,
        loading: creating,
        danger: true,
        className: "bg-[#369F17!important] hover:bg-[#369F17CC!important]",
      }}
      okText={t("Create project!")}
      title={t("Create new project")}
      onOk={() => setCreating(true)}
    >
      {/* {!created ? ( */}
      <div className="py-[20px]">
        <div className="text-dark1 mb-[30px] text-[15px] leading-24">
          {t("Enter the domain you would like to create as")} <br />
          {t("a project and click on Create project")}
        </div>

        <Input
          placeholder="yoursite.com"
          className="h-[40px] px-[16px]"
          onBlur={() => validateDomain()}
          value={inputValue}
          onChange={handleInputChange}
          prefix={
            <svg
              width={21}
              height={20}
              viewBox="0 0 21 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M18.901 9.99935C18.901 5.39935 15.1677 1.66602 10.5677 1.66602C5.96771 1.66602 2.23438 5.39935 2.23438 9.99935C2.23438 14.5993 5.96771 18.3327 10.5677 18.3327"
                stroke="#354252"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M7.23405 2.5H8.06738C6.44238 7.36667 6.44238 12.6333 8.06738 17.5H7.23405"
                stroke="#354252"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M13.0674 2.5C13.8757 4.93333 14.2841 7.46667 14.2841 10"
                stroke="#354252"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M3.06738 13.3333V12.5C5.50072 13.3083 8.03405 13.7167 10.5674 13.7167"
                stroke="#354252"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M3.06738 7.5C7.93405 5.875 13.2007 5.875 18.0674 7.5"
                stroke="#354252"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M15.734 17.8334C17.2068 17.8334 18.4007 16.6394 18.4007 15.1667C18.4007 13.6939 17.2068 12.5 15.734 12.5C14.2613 12.5 13.0674 13.6939 13.0674 15.1667C13.0674 16.6394 14.2613 17.8334 15.734 17.8334Z"
                stroke="#354252"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M18.9007 18.3333L18.0674 17.5"
                stroke="#354252"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          }
        />
        <div
          className={cn("pt-1.5 pl-3 text-xs text-red-500", {
            hidden: error?.length < 1,
          })}
        >
          {error}
        </div>
      </div>
      {/* ) : (
        <div className="py-[20px] flex flex-col justify-center items-center gap-[35px]">
          <CheckIcon3 />
          <div className="text-content">
            {t("Project successfully created!")}
          </div>
        </div>
      )} */}
    </Modal>
  );
}

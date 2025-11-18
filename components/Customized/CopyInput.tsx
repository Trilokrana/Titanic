import { DocumentDuplicateIcon } from "@heroicons/react/24/outline";
import { message } from "antd";
import copy from "copy-to-clipboard";
import {useTranslations} from "next-intl";
import React from "react";

interface CopyInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  tag?: "textarea" | "input";
}

export default function CopyInput({ tag = "input", ...props }: CopyInputProps) {
  const { t } = useTranslation("global");
  const handleCopy = () => {
    if (!!props?.value) {
      copy(props.value + "");
      message.success(`${t("COPIED")}`);
    }
  };

  let component = <input {...props} />;

  if (tag === "textarea") {
    // @ts-ignore
    component = <textarea {...props} />;
  }

  return (
    <div className="relative w-full">
      {component}
      {props.value?.toString().length ? (
        <button
          onClick={handleCopy}
          className="absolute right-[10px] top-[10px] opacity-80 hover:opacity-100"
        >
          <DocumentDuplicateIcon className="h-5 w-5" />
        </button>
      ) : (
        <></>
      )}
    </div>
  );
}

"use client";

import { DocumentDuplicateIcon } from "@heroicons/react/24/outline";
import copy from "copy-to-clipboard";
import { useTranslations } from "next-intl";
import React from "react";
import { useMessage } from "@/hooks/useMessage";

interface CopyInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  tag?: "textarea" | "input";
}

export default function CopyInput({ tag = "input", ...props }: CopyInputProps) {
  const t = useTranslations("Dashboard");
  const message = useMessage();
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
          className="absolute top-[10px] right-[10px] opacity-80 hover:opacity-100"
        >
          <DocumentDuplicateIcon className="h-5 w-5" />
        </button>
      ) : (
        <></>
      )}
    </div>
  );
}

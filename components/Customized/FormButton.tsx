import { cn } from "@/utils/cn";
import { Spin } from 'antd';
import React from "react";

interface FormButtonProps
  extends React.DetailedHTMLProps<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    HTMLButtonElement
  > {
  loading?: boolean;
}

export default function FormButton({
  loading,
  children,
  ...props
}: FormButtonProps) {
  return (
    <button
      {...props}
      disabled={loading ? loading : props.disabled ?? loading}
      className={cn("cursor-pointer inline-flex items-center justify-center gap-2", props.className, {
        "opacity-60": loading,
      })}
    >
      {loading ? (
        <Spin className="h-[16px] w-[16px] mr-3 -mt-[3px]" />
      ) : (
        <></>
      )}
      <span className="text-inherit">{children}</span>
    </button>
  );
}

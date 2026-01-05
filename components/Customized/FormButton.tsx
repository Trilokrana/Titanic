import { cn } from "@/utils/cn";
import Spinner from "@/components/Customized/Spinner";import React from "react";

interface FormButtonProps extends React.DetailedHTMLProps<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  HTMLButtonElement
> {
  loading?: boolean;
}

export default function FormButton({
  loading,
  children,
  className,
  ...props
}: FormButtonProps) {
  return (
    <button
      {...props}
      disabled={loading ? loading : (props.disabled ?? loading)}
      className={cn(
        "cursor-pointer",
        {
          "opacity-60": loading,
        },
        className
      )}
    >
      {loading ? (
        <Spinner className="h-[16px] w-[16px] mr-3 -mt-[3px] !text-white fill-primary/70" />
      ) : null}
      <span>{children}</span>
    </button>
  );
}

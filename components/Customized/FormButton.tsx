import { cn } from "@/utils/cn";
import Spinner from "@/components/Customized/Spinner";
import React from "react";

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
        "cursor-pointer! flex items-center justify-center",
        {
          "opacity-60": loading,
        },
        className
      )}
    >
      {loading ? <Spinner className="mr-2 text-gray-400!" size={16} /> : null}
      <span>{children}</span>
    </button>
  );
}

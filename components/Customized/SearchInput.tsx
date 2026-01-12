"use client";

import { SearchIcon } from "@/components/Icons";
import { Input, type InputProps } from "antd";
import { useTranslations } from "next-intl";

export default function SearchInput({ className, ...props }: InputProps) {
  const t = useTranslations("Dashboard");

  return (
    <Input
      placeholder={t("Search")}
      prefix={<SearchIcon className="w-4 h-4 text-gray-500 mr-2" />} 
      {...props}
   
      className={`
        flex items-center 
        w-fit! rounded-md 
        border-none shadow-none 
        bg-secondary 
        py-2.5 px-4 
        text-16 font-medium
        focus:ring-0 
        ${className || ""}
      `}
   
      styles={{
        input: { backgroundColor: "transparent" } 
      }}
    />
  );
}
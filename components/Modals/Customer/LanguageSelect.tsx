"use client";

import React from "react";
import { LanguageIcon } from "@heroicons/react/24/outline";
import { Select } from "antd";
import { useLocale } from "next-intl"; 
import { usePathname, useRouter } from "next/navigation"; 
import Axios from "@/utils/axios";

export default function LanguageSelect() {
  const locale = useLocale(); 
  const router = useRouter();
  const pathname = usePathname();

  const handleLanguageChange = async (newLang: string) => {
    await Axios.post("/api/settings/change-language", {
      LANGUAGE: newLang,
    }).catch((err) => console.error(err));

    const newPath = pathname.replace(`/${locale}`, `/${newLang}`);

    // 3. Navigate to new language
    router.replace(newPath);
  };

  return (
    <Select
      value={locale} // ✅ Pass the string 'en' or 'de' here
      onChange={handleLanguageChange}
      size={"large"}
      suffixIcon={<LanguageIcon className="h-[24px] w-[24px]" />}
      className="min-w-[120px]" // Optional: ensures width for text
    >
      <Select.Option value="de">
        <span className="mr-3">Deutsch</span>
      </Select.Option>
      <Select.Option value="en">
        <span className="mr-3">English</span>
      </Select.Option>
    </Select>
  );
}
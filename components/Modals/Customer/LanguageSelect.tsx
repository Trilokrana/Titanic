"use client";

import React from "react";
import { LanguageIcon } from "@heroicons/react/24/outline";
import { Select } from "antd";
import { Locale, useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import Axios from "@/utils/axios";
import { usePathname, useRouter } from "@/i18n/routing";
import { useShared } from "@/context/SharedContext";

export default function LanguageSelect() {
  const [isPending, startTransition] = React.useTransition();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { customer } = useShared();

  const handleLanguageChange = async (newLang: string) => {
    if (customer?.ID) {
      await Axios.post("/api/settings/change-language", {
        LANGUAGE: newLang,
      }).catch((err) => console.error(err));
    }

    startTransition(() => {
      router.replace(
        // @ts-expect-error -- TypeScript will validate that only known `params`
        // are used in combination with a given `pathname`. Since the two will
        // always match for the current route, we can skip runtime checks.
        { pathname, params },
        { locale: newLang as Locale }
      );
    });
  };

  return (
    <Select
      value={locale}
      onChange={handleLanguageChange}
      size={"large"}
      suffixIcon={<LanguageIcon className="h-[24px] w-[24px]" />}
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

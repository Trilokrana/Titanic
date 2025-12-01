"use client";

import BasicMeta from "@/components/Others/BasicMeta";
import WithdrawalList from "@/components/Others/WithdrawalList";
import { useTranslations } from "next-intl";

export default function AdminWithdrawalsPage() {
  const t = useTranslations("AdminWithdrawals");

  return (
    <>
      <BasicMeta title={t("metaTitle")} />

      <div>
        <div className="text-content text-22 font-medium leading-[38px]">
          {t("title")}
        </div>

        <div className="border-[#DEE8F4] bg-white rounded-lg pb-5 mt-5">
          <WithdrawalList />
        </div>
      </div>
    </>
  );
}



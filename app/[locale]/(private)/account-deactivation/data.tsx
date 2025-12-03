"use client";

import FooterText from "@/components/Customized/FooterText";
import PageLayout from "@/components/Layout/Others/PageLayout";
import BasicMeta from "@/components/Others/BasicMeta";
import { ArrowLeftIcon } from "@heroicons/react/20/solid";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";

export default function LinkExpired() {
  const t = useTranslations("global");
  const router = useRouter();

  return (
    <PageLayout hideMenu>
      <BasicMeta title="Account Deactivated" />

      <div className="h-[calc(90vh-65px)] w-screen flex flex-col justify-center items-start p-20">
        <div className="text-primary font-semibold text-16">Sorry!</div>
        <div className="text-gray-900 font-semibold text-[60px]">
          {t("This did not work")}
        </div>
        <div className="mt-2 font-normal text-gray-600">
          {t("Please contact our support")}
        </div>

        <div className="flex gap-5">
          <button
            onClick={router?.back}
            className="h-[60px] text-18 leading-[28px] mt-10 font-semibold bg-white rounded-lg px-8 text-gray-700 border border-gray-300 flex items-center gap-[12px] shadow-sm-light"
          >
            <ArrowLeftIcon className="h-[24px]" />
            {t("back")}
            zurück
          </button>
          <button
            id="launch-chat"
            className="h-[60px] text-18 leading-[28px] mt-10 font-semibold bg-primary rounded-lg px-8 text-white"
          >
            {t("Start Live Chat!")}
          </button>
        </div>
      </div>
      <div className="p-20 pt-0 text-14">
        <FooterText />
      </div>
    </PageLayout>
  );
}

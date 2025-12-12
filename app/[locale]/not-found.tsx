"use client";

import FooterText from "@/components/Customized/FooterText";
import PageLayout from "@/components/Layout/Others/PageLayout";
import BasicMeta from "@/components/Others/BasicMeta";
import { useShared } from "@/context/SharedContext";
import { useRouter } from "@/i18n/routing";
import { ArrowLeftIcon } from "@heroicons/react/20/solid";
import { useTranslations } from "next-intl";

export default function NotFound() {
  const t = useTranslations("NotFound");
  const { user } = useShared();
  const router = useRouter();

  return (
    <PageLayout hideMenu>
      <BasicMeta title="Not found" />

      <div className="h-[calc(90vh-65px)] w-screen flex flex-col justify-center items-start p-5 md:p-20">
        <div className="text-primary font-semibold text-16">404</div>
        <div className="text-gray-900 font-semibold text-[40px] md:text-[60px]">
          {t("This page does not exist!")}
        </div>
        <div className="mt-2 font-normal text-gray-600 mb-10">
          {t("The page no longer exists")}
        </div>

        <div className="flex gap-5">
          <button
            onClick={() => router?.back()}
            className="h-[40px] md:h-[60px] text-14 md:!text-18 leading-[28px] mt-10 font-semibold bg-white rounded-lg px-4 md:px-8 text-gray-700 border border-gray-300 flex items-center gap-[12px] shadow-sm-light"
          >
            <ArrowLeftIcon className="h-[24px]" />
            {t("back")}
          </button>
          <button
            onClick={() => {
              if (user?.id) {
                router.replace("/dashboard");
              } else {
                router.replace("/sign-in");
              }
            }}
            className="h-[40px] md:h-[60px] text-14 md:!text-18 leading-[28px] mt-10 font-semibold bg-primary rounded-lg px-4 md:px-8 !text-white"
          >
            {t("Dashboard")}
          </button>
        </div>
      </div>
      <div className="p-20 pt-0 text-14">
        <FooterText />
      </div>
    </PageLayout>
  );
}

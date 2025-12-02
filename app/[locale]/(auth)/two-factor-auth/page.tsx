"use client";
import TwoFactorAuth from "@/components/Auth/SignIn/TwoFactorAuth";
import ErrorBanner from "@/components/Customized/ErrorBanner";
import { MailIcon } from "@/components/Icons";
import LanguageSelect from "@/components/Modals/Customer/LanguageSelect";
import BasicMeta from "@/components/Others/BasicMeta";
import { getLink } from "@/utils/functions";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";

export default function TwoFactorAuthPage() {
  const t = useTranslations("ResetPassword");
  const lang = useLocale();

  return (
    <div>
      <BasicMeta title="Einloggen bei Linkbroker" url="/two-factor-auth" />

      <Link
        href={lang === "de" ? "https://linkbroker.de" : "https://linkbroker.io"}
      >
        <div className="flex h-[60px] w-full items-center justify-center bg-[#1A2742] md:h-[95px]">
          <img src="/assets/svg/logo-text.svg" alt="" className="h-[20px]" />
        </div>
      </Link>

      <ErrorBanner />

      <div className="relative flex h-[calc(100vh-95px)] w-screen min-h-[800px] flex-col items-center justify-center pb-[40px]">
        <TwoFactorAuth />

        <div className="md:absolute md:top-10 md:right-10 mt-[40px] flex items-center gap-3 md:mt-0">
          <LanguageSelect />
        </div>

        <div className="md:absolute md:bottom-[20px] md:left-[50%] mb-[15px] mt-[20px] flex w-full flex-col justify-center whitespace-nowrap md:mb-0 md:translate-x-[-50%]">
          <a
            href="mailto:support@linkbroker.de"
            className="mb-[10px] flex h-[20px] items-center justify-center gap-2 text-14 text-[#4C4CC3] hover:opacity-80 md:hidden"
          >
            <MailIcon className="h-[16px] w-[16px] stroke-[#4C4CC3]" />
            <span>support@linkbroker.de</span>
          </a>

          <div className="text-14 text-center md:text-16">
            <a href={getLink("Imprint", lang)} className="hover:text-[#4C4CC3]">
              {t("Imprint")}
            </a>
            {" | "}
            <a href={getLink("Privacy", lang)} className="hover:text-[#4C4CC3]">
              {t("Privacy")}
            </a>
            {" | "}
            <a href={getLink("TC", lang)} className="hover:text-[#4C4CC3]">
              {t("T&C")}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

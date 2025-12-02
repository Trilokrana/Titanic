'use client';
import SignIn from "@/components/Auth/SignIn/SignIn";
import TwoFactorAuth from "@/components/Auth/SignIn/TwoFactorAuth";
import ErrorBanner from "@/components/Customized/ErrorBanner";
import { MailIcon } from "@/components/Icons";
import LanguageSelect from "@/components/Modals/Customer/LanguageSelect";
import BasicMeta from "@/components/Others/BasicMeta";
import { useShared } from "@/context/SharedContext";
import { getLink } from "@/utils/functions";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";

export default function TwoFactorAuthPage() {
  const t = useTranslations("TwoFactorAuth");
  const lang = useLocale();

  return (
    <div className="dark">
      <BasicMeta title="Einloggen bei Linkbroker" url="/sign-in" />

      <Link
        href={lang === "de" ? "https://linkbroker.de" : "https://linkbroker.io"}
      >
        <div className="h-[60px] md:h-[95px] bg-[#1A2742] flex justify-center items-center">
          <img src="/assets/svg/logo-text.svg" alt="" className="h-[20px]" />
        </div>
      </Link>

      <ErrorBanner />

      <div className="h-[calc(100vh-95px)] pb-[40px] w-screen flex flex-col justify-center items-center relative">
        <TwoFactorAuth />

        <div className="md:absolute mt-[40px] md:mt-0 md:top-10 md:right-10 gap-3 flex items-center">
          <LanguageSelect />
        </div>
        <div className="w-full mb-[15px] md:mb-0 mt-[20px] whitespace-nowrap md:absolute md:bottom-[20px] md:left-[50%] md:translate-x-[-50%] flex flex-col justify-center">
          <a
            href="mailto:support@linkbroker.de"
            className="md:hidden mb-[10px] h-[20px] text-14 text-[#4C4CC3] flex justify-center items-center gap-2 hover:opacity-80"
          >
            <MailIcon className="h-[16px] w-[16px] stroke-[#4C4CC3]" />
            <span>support@linkbroker.de</span>
          </a>

          <div className="text-center text-14 md:text-16">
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

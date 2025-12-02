'use client';
import ResetPasswordSucess from "@/components/Auth/SignIn/ResetPasswordSucess";
import BasicMeta from "@/components/Others/BasicMeta";
import { getLink } from "@/utils/functions";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";

export default function ResetPasswordSuccess() {
  const lang = useLocale();
  return (
    <div>
      <BasicMeta title="Reset Password Success" />

      <Link href="https://linkbroker.de">
        <div className="h-[95px] bg-[#1A2742] flex justify-center items-center">
          <img src="/assets/svg/logo-text.svg" alt="" className="h-[20px]" />
        </div>
      </Link>

      <div className="h-[calc(100vh-95px)] pb-[40px] w-screen flex flex-col justify-center items-center relative">
        <ResetPasswordSucess />

        <div className="absolute bottom-10 left-[50%] translate-x-[-50%]">
          {" "}
          <a href={getLink("Imprint", lang)} className="hover:text-[#4C4CC3]">
            Impressum
          </a>
          {" | "}
          <a href={getLink("Privacy", lang)} className="hover:text-[#4C4CC3]">
            Datenschutz
          </a>
          {" | "}
          <a href={getLink("TC", lang)} className="hover:text-[#4C4CC3]">
            {" AGB"}
          </a>
        </div>
      </div>
    </div>
  );
}

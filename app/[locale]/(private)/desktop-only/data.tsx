"use client";
import { MailIcon } from "@/components/Icons";
import { EmptyIllustration } from "@/components/Customized/Illustrations";
import { getLink } from "@/utils/functions";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import React from "react";

export default function SignInPage() {
  const lang = useLocale();

  return (
    <div>
      <Link href="https://linkbroker.de">
        <div className="h-[60px] md:h-[95px] bg-[#1A2742] flex justify-center items-center">
          <img src="/assets/svg/logo-text.svg" alt="" className="h-[20px]" />
        </div>
      </Link>

      <div className="mt-[80px] h-[calc(100vh-140px)] pb-[40px] w-screen flex flex-col justify-center items-center relative">
        <div className="px-[16px] flex flex-col justify-center items-center">
          <EmptyIllustration />
          <div className="text-center mt-8 text-[30px] leading-[38px] font-semibold text-content">
            Dies ist eine Desktop Anwendung!
          </div>
          <div className="max-w-[506px] text-center mt-3 mb-2 text-16 leading-24 text-content">
            Bitte nutze einen Desktop-Computer oder Laptop um Linkbroker zu
            verwenden. Die mobile Version befindet sich bereits in der
            Entwicklung und wird in Kürze bereit stehen.{" "}
          </div>
        </div>

        <div className="whitespace-nowrap absolute bottom-[20px] left-[50%] translate-x-[-50%] flex flex-col justify-center">
          <a className="mb-[10px] h-[20px] text-14 text-[#4C4CC3] flex justify-center items-center gap-2 hover:opacity-80">
            <MailIcon className="h-[16px] w-[16px] stroke-[#4C4CC3]" />
            <span>support@linkbroker.de</span>
          </a>

          <div className="text-14 md:text-16">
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
    </div>
  );
}

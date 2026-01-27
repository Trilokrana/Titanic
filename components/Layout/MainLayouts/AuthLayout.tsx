import { MailIcon } from "@/components/Icons";
import { getLink } from "@/utils/functions";
import { Button, Progress } from "antd";
import { cn } from "@/utils/cn";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { usePathname } from "@/i18n/routing";
import React, { useEffect } from "react";
import styled from "styled-components";
import LanguageSelect from "../../Modals/Customer/LanguageSelect";
import { useShared } from "@/context/SharedContext";
import { UserSwitchOutlined } from "@ant-design/icons";
import Show from "@/components/Others/Show";
const CustomProgress = styled(Progress)`
  margin: 0px !important;
  & .ant-progress-outer {
  }

  & .ant-progress-inner,
  & .ant-progress-bg {
    display: block;
    border-radius: 0px !important;
  }
`;

interface AuthLayoutProps {
  stepIndex: number;
  steps: Array<{
    title: string;
    subTitle: string;
    icon: React.ReactNode;
  }>;
  children: React.ReactNode | React.ReactNode[];
}

export default function AuthLayout({
  stepIndex,
  steps,
  children,
}: AuthLayoutProps) {
  const pathname = usePathname();
  const { customer, switchIntAccMode } = useShared();
  const t = useTranslations("ResetPassword");
  const lang = useLocale();

  console.log(
    customer,
    customer?.IS_INTERNAL,
    !!customer?.LINKED_INTERNAL_ACCOUNT
  );

  return (
    <div className="md:h-screen md:grid grid-cols-[repeat(24,minmax(0,1fr))]">
      <div className="col-span-9 md:h-screen bg-[#1A2742] md:p-[50px] md:pb-[40px] h-[60px] md:h-unset flex md:flex-col justify-center md:justify-between items-center md:items-start">
        <div className="w-full flex items-center justify-between gap-3">
          <Link href={"/sign-in"}>
            <img src="/assets/svg/logo-text.svg" alt="" className="h-[20px]" />
          </Link>

          <Show
            IF={customer?.IS_INTERNAL && !!customer?.LINKED_INTERNAL_ACCOUNT}
          >
            <Button
              type="primary"
              icon={<UserSwitchOutlined />}
              className="text-white! border-white/40 hover:border-white hover:text-[#E1FF00]"
              onClick={() => switchIntAccMode("INTERNAL")}
            >
              Switch
            </Button>
          </Show>
        </div>

        <div className="hidden md:flex flex-col">
          {steps.map((step, index, arr) => (
            <div
              key={index}
              className={cn("transition-all", {
                "opacity-60": stepIndex !== index,
                "opacity-100": stepIndex === index,
              })}
            >
              <div key={index} className="flex items-center gap-[16px]">
                <div
                  className={cn(
                    "h-[48px] w-[48px] flex justify-center items-center rounded-lg transition-all",
                    {
                      "bg-[#E1FF00]": stepIndex >= index,
                      "bg-[#A3A9B3]": stepIndex < index,
                    }
                  )}
                >
                  {step.icon}
                </div>
                <div
                  className={cn("transition-all", {
                    "text-white": stepIndex >= index,
                    "text-[#9CA2AF]": stepIndex < index,
                  })}
                >
                  <div className="text-16 leading-5 font-semibold">
                    {t(step.title)}
                  </div>
                  <div className="text-16 leading-5 font-normal">
                    {t(step.subTitle)}
                  </div>
                </div>
              </div>
              {index < arr.length - 1 && (
                <div className="h-[48px] w-[48px] flex justify-center items-center">
                  <div
                    className={cn("w-[2px] h-[26px] rounded transition-all", {
                      "bg-[#E1FF00]": stepIndex >= index,
                      "bg-[#A3A9B3]": stepIndex < index,
                    })}
                  ></div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="w-full hidden md:flex justify-between items-center text-14 text-[#F2F4F7]">
          <div>© 2025 | JustScale GmbH</div>
          <a className="flex items-center w-fit">
            <MailIcon />
            <span className="pl-2 text-[#F2F4F7]">support@linkbroker.de</span>
          </a>
        </div>
      </div>
      <div className="md:hidden w-full mt-[-2.5px]">
        <CustomProgress
          percent={((stepIndex + 1) / (steps?.length + 1)) * 100}
          strokeColor="#4C4CC3"
          size={["100%", 15]}
          showInfo={false}
          className="w-full"
        />
      </div>
      <div className="min-h-[calc(100vh-175px)] md:h-unset col-[span_15_/_span_15] flex flex-col md:flex-row mt-[80px] md:mt-0 items-center justify-center relative">
        <div className="px-[16px] md:px-0 flex-1 block md:flex items-center justify-center">
          {children}
        </div>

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

          <div
            className={cn("text-center text-14 md:text-16", {
              "md:hidden": pathname.endsWith("/choose-industry"),
            })}
          >
            <a
              href={getLink("Imprint", lang)}
              className="text-gray-500! hover:text-[#4C4CC3]!"
            >
              {t("Imprint")}
            </a>
            {" | "}
            <a
              href={getLink("Privacy", lang)}
              className="text-gray-500! hover:text-[#4C4CC3]!"
            >
              {t("Privacy")}
            </a>
            {" | "}
            <a
              href={getLink("TC", lang)}
              className="text-gray-500! hover:text-[#4C4CC3]!"
            >
              {t("T&C")}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

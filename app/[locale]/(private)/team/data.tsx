"use client";

import Button from "@/components/Customized/Button";
import { CheckIcon2 } from "@/components/Icons";
import { useTranslations } from "next-intl";
import { useState } from "react";
import SetupTeamModal from "@/components/Modals/Others/SetupTeamModal";

export default function Team() {
  const t = useTranslations("Team");
  const [setupModalOpen, setSetupModalOpen] = useState(false);

  const benefits = [
    {
      title: t("benefit1Title"),
      description: t("benefit1Description"),
    },
    {
      title: t("benefit2Title"),
      description: t("benefit2Description"),
    },
    {
      title: t("benefit3Title"),
      description: t("benefit3Description"),
    },
  ];

  return (
    <div
      className="min-h-screen rounded-lg"
      style={{
        background:
          "radial-gradient(47.4% 30.4% at 50% 30%, rgba(62, 79, 234, 0.12) 50.22%, rgba(62, 79, 234, 0) 75.96%)",
      }}
    >
      <div className="px-8 py-12">
        {/* Hero Section */}
        <div className="grid grid-cols-2 gap-4 rounded-t-2xl">
          {/* Heading content */}
          <div className="space-y-[24px]">
            <div className="flex items-center gap-4">
              <div className="rounded-[20px] h-[38px] bg-[#F5F8FA] max-w-fit px-[22px] py-[7px] font-medium text-[#2B456B] text-[14px] leading-[24px]">
                {t("badge")}
              </div>
            </div>
            <div className="space-y-[24px]">
              <h1 className="text-[#2B456B] font-medium text-[36px] leading-[120%] max-w-[515px]">
                {t("heroTitle")}
              </h1>
              <div>
                <ul className="space-y-2">
                  {benefits.map((benefit, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckIcon2 className="w-[18px] stroke-[#3E4FEA]" />
                      <div className="flex flex-col gap-1">
                        <span className="text-[16px] leading-[24px] text-[#2B456B] font-medium -mt-[2px]">
                          {benefit.title}
                        </span>
                        <span className="text-[14px] leading-[20px] text-[#475467]">
                          {benefit.description}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button
                $color="#3E4FEA"
                className="!text-white !font-medium !border-none !py-[12px] !px-[16px] !text-[14px] !rounded-[42px] !h-[48px] !shadow-none"
                onClick={() => setSetupModalOpen(true)}
              >
                {t("ctaButton")}
              </Button>
            </div>
          </div>

          {/* Benefit Cards */}
          <div className="grid grid-cols-1 gap-4 pt-[60px]">
            {benefits.map((benefit, index) => (
              <div
                key={index}
                className="bg-white p-6 rounded-[20px] shadow-sm border border-outline-1"
              >
                <h3 className="text-[18px] font-semibold text-[#2B456B] mb-2">
                  {benefit.title}
                </h3>
                <p className="text-[14px] leading-[20px] text-[#475467]">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <SetupTeamModal
        open={setupModalOpen}
        onCancel={() => setSetupModalOpen(false)}
        onSuccess={() => {
          // Handle success - maybe refresh data or show success message
          setSetupModalOpen(false);
        }}
      />
    </div>
  );
}

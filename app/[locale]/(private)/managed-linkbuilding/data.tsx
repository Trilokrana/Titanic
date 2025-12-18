"use client";
import Button from "@/components/Customized/Button";
import { CheckIcon5, HeadphoneIcon } from "@/components/Icons";
import NeedHelpPopoverContent from "@/components/Others/NeedHelpPopoverContent";
import { ManagedLinkbuildingFaqs } from "@/data/managed-linkbuilding";
import { CustomButton } from "@/styles/ProductTableStyles";
import { Popover } from "antd";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";

export default function Linkpakete() {
  const t = useTranslations("ManagedLinkbuilding");
  const lang = useLocale();

  return (
    <>
      <div className="bg-white p-[32px] text-[#475467] rounded-[6px]">
        <div className="grid grid-cols-6 gap-[26px]">
          <div className="mb-[32px] col-span-6">
            <div className="flex items-center justify-between">
              <div className="text-[32px] leading-[41px] font-bold">
                {t("Outsource your link building")}
                <span className="text-[#1A73E8]"> {t("to professionals")}</span>
              </div>
              <Popover
                content={<NeedHelpPopoverContent />}
                title={null}
                placement="bottomRight"
              >
                <CustomButton
                  className="border !font-medium !h-[40px] min-w-[40px] !text-[#475467]"
                  icon={
                    <HeadphoneIcon className="!h-[16px] stroke-[#475467] -mr-1.5 -mt-1" />
                  }
                >
                  {t("Need Help?")}
                </CustomButton>
              </Popover>
            </div>

            <div className="mt-[14px] text-14 leading-24">
              {t("MANAGED_INTRO_1")}
              <br />
              {t("MANAGED_INTRO_2")}
              <br />
              <br />
              <span className="font-bold text-18 leading-22">
                {t("THIS_IS_WHERE_WE_COME_IN")}
              </span>
              <br />
              <br />
              {t("MANAGED_INTRO_3")}
              <br />
              {t("MANAGED_INTRO_4")}
            </div>
          </div>

          <div className="col-span-3 px-[24px] py-[32px] rounded-[4px] bg-[#F5F8FA]">
            <div className="text-18 leading-22 font-semibold mb-[20px]">
              {t("WHO_IS_MANAGED_FOR")}
            </div>

            <div className="text-14 leading-22">
              {t("WHO_IS_MANAGED_DESC_1")}
              <br />
              <br />
              <span className="font-bold leading-20">
                {t("WHO_IS_MANAGED_HEADER_2")}
              </span>
              <br />
              <br />
              <ul className="list-disc pl-6 space-y-2">
                <li>{t("TARGET_AUDIENCE_ECOMMERCE")}</li>
                <li>{t("TARGET_AUDIENCE_SERVICE")}</li>
                <li>{t("TARGET_AUDIENCE_STARTUP")}</li>
                <li>{t("TARGET_AUDIENCE_BUSINESS")}</li>
                <li>{t("TARGET_AUDIENCE_AGENCY")}</li>
              </ul>
              <br />
              <span className="font-bold leading-20">
                {t("WHAT_WE_TAKE_CARE_OF")}
              </span>
              <br />
              <br />
              <ul className="list-disc pl-6 space-y-2">
                <li>{t("SERVICE_RESEARCH")}</li>
                <li>{t("SERVICE_TOPIC_SELECTION")}</li>
                <li>{t("SERVICE_CONTENT_CREATION")}</li>
                <li>{t("SERVICE_IMPLEMENTATION")}</li>
                <li>{t("SERVICE_ANALYSIS")}</li>
                <li>{t("SERVICE_TRANSPARENCY")}</li>
              </ul>
            </div>
          </div>

          <div className="col-span-3 py-[32px] rounded-[4px] bg-[#F5F8FA]">
            <div className="flex justify-between items-end px-[32px] pb-[32px] ">
              <div className="">
                <div className="flex items-center gap-[8px]">
                  <div className="text-18 font-semibold leading-22 capitalize">
                    {t("MANAGED_FROM_PROS")}
                  </div>
                </div>
                <div className="mt-[16px] text-14 leading-22">
                  {t("INCLUDING_SUPPORT")}
                </div>
                <div className="mt-[16px] text-14 leading-22">
                  {t("MANAGED_DESC_FREE")}
                </div>
              </div>
            </div>
            <div className="p-[32px] border-y-[0.8px] border-[#E4E7EC]">
              <div className="font-semibold leading-20">
                {t("YOU_BENEFIT_FROM")}
              </div>

              <div className="mt-[32px] grid grid-cols-1 lg:grid-cols-2 gap-x-[32px] gap-y-[16px]">
                {[
                  "BENEFIT_ANALYSIS",
                  "BENEFIT_CONCEPT",
                  "BENEFIT_SELECTION",
                  "BENEFIT_PLACEMENT",
                  "BENEFIT_LEARN",
                  "BENEFIT_VALUE",
                  "BENEFIT_IMPLEMENTATION",
                  "BENEFIT_REPORTING",
                ].map((text, i) => (
                  <div
                    key={i}
                    className="col-span-1 flex items-center gap-[12px]"
                  >
                    <CheckIcon5 className="w-[20px] h-[20px] min-w-[20px]" />
                    <div className="text-14 leading-20">{t(text)}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="p-[32px]">
              <Link
                target="_blank"
                href={
                  lang === "de"
                    ? "https://calendly.com/d/cpnv-wzq-ztc/personliches-beratungsgesprach"
                    : "https://calendly.com/d/cqkv-txq-9p9/personal-consultation"
                }
              >
                <Button
                  block
                  $color="#3D50EA"
                  type="primary"
                  className="!h-[44px] !px-[18px] !rounded-[8px] !text-14 !font-semibold !shadow-none"
                  onClick={() => {}}
                >
                  {t("Book an appointment now!")}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white mt-[46px] p-[32px] text-[#475467] rounded-[6px]">
        <div className="text-[#475467] font-semibold text-[36px] leading-[44px] tracking-[-0.72px]">
          {t("How it works")}:
        </div>

        <div className="mt-[22px] grid grid-cols-6 gap-[22px]">
          <div className="col-span-2 px-[24px] py-[40px] bg-[#F5F8FA] rounded-[8px]">
            <div className="text-[48px] leading-[48px] font-semibold text-[#475467]">
              01
            </div>
            <div className="mt-[12px] mb-[8px] text-[20px] leading-[28px] font-bold text-[#1A73E8]">
              {t("Define goals")}
            </div>
            <div className="text-14 leading-[22px] font-normal text-[#475467]">
              {t("STEP_1_DESC")}
            </div>
          </div>

          <div className="col-span-2 px-[24px] py-[40px] bg-[#F5F8FA] rounded-[8px]">
            <div className="text-[48px] leading-[48px] font-semibold text-[#475467]">
              02
            </div>
            <div className="mt-[12px] mb-[8px] text-[20px] leading-[28px] font-bold text-[#1A73E8]">
              {t("Analysis & offer")}
            </div>
            <div className="text-14 leading-[22px] font-normal text-[#475467]">
              {t("STEP_2_DESC")}
            </div>
          </div>

          <div className="col-span-2 px-[24px] py-[40px] bg-[#F5F8FA] rounded-[8px]">
            <div className="text-[48px] leading-[48px] font-semibold text-[#475467]">
              03
            </div>
            <div className="mt-[12px] mb-[8px] text-[20px] leading-[28px] font-bold text-[#1A73E8]">
              {t("Implementation & reporting")}
            </div>
            <div className="text-14 leading-[22px] font-normal text-[#475467]">
              {t("STEP_3_DESC")}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white mt-[46px] p-[32px] text-[#475467] rounded-[6px]">
        <div className="text-[#475467] font-semibold text-[36px] leading-[44px] tracking-[-0.72px]">
          FAQs
        </div>
        <div className="w-2/3 mt-[20px] text-16 leading-[30px] font-normal text-[#6D758F]">
          {t("MANAGED_FAQ_INTRO")}{" "}
          <span
            id="launch-chat"
            className="text-[#1A73E8] hover:opacity-60 cursor-pointer underline underline-offset-4"
          >
            {t("CHAT_SUPPORT_LINK")}
          </span>
        </div>

        <div className="my-[48px] grid grid-cols-6 gap-x-[32px] gap-y-[64px]">
          {ManagedLinkbuildingFaqs.map((faq, index) => (
            <div key={index} className="col-span-2">
              <div className="text-16 leading-[28px] font-semibold text-[#475467]">
                {t(faq.question)}
              </div>
              <div className="text-14 leading-[24px] font-normal text-[#475467]">
                {t(faq.answer)}
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-[4px] bg-[#F5F8FA] p-[32px] flex items-center justify-between">
          <div className="w-2/3">
            <div className="text-20 leading-[30px] font-semibold text-[#475467]">
              {t("Still have questions?")}
            </div>
            <div className="mt-[8px] text-16 leading-[28px] font-normal text-[#475467]">
              {t("MANAGED_CALL_DESC")}
            </div>
          </div>

          <Link
            target="_blank"
            href={
              lang === "de"
                ? "https://calendly.com/d/cpnv-wzq-ztc/personliches-beratungsgesprach"
                : "https://calendly.com/d/cqkv-txq-9p9/personal-consultation"
            }
          >
            <Button
              target="_blank"
              $color="#3D50EA"
              type="primary"
              className="!h-[48px] !w-[230px] !px-[18px] !rounded-[8px] !text-14 !font-semibold !shadow-none"
            >
              {t("Book a Consultation!")}
            </Button>
          </Link>
        </div>
      </div>
    </>
  );
}

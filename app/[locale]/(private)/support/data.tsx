import { CheckIcon } from "@/components/Icons";
import BasicMeta from "@/components/Others/BasicMeta";
import { generateArr } from "@/utils/functions";
import { useTranslations } from "next-intl";

export default function FAQ() {
  const t = useTranslations("faq");

  return (
    <div>
      <BasicMeta title="FAQ" url="/support" />

      <div className="bg-white rounded-[8px]">
        <div className="py-5 px-6">
          <div className="mb-1">
            <div className="mb-5 bg-white border p-8 rounded-[8px] flex justify-between">
              <div>
                <div className="text-20 text-[#4C4CC3] font-semibold ">
                  {t("Do you have more questions?")}
                </div>
                <div className="pt-2 text-14 leading-24 text-content">
                  {t(
                    "Just contact our team - we'll be happy to help you by phone, live chat or email"
                  )}
                </div>
              </div>

              <button
                id="launch-chat"
                className="min-w-[150px] px-[15px] h-[45px] text-16 font-semibold !text-white bg-primary rounded-xl cursor-pointer"
              >
                {t("Live Chat!")}
              </button>
            </div>

            <div className="bg-white border p-8 rounded-[8px]">
              <div className="text-24 text-[#4C4CC3] font-semibold ">
                {t("Our conditions for backlinks")}
              </div>
              <div className="text-16 mt-3 text-content">
                {t("The following applies to all backlinks purchased from us")}
              </div>

              <div className="mt-8 grid grid-cols-3 gap-y-5">
                {[
                  "High quality content",
                  "Fast processing (approx 5 days)",
                  "Dofollow links",
                  "Lifetime (permanent linking)",
                  "1 year link guarantee",
                  "Best price guarantee",
                ].map((item, index) => (
                  <div key={index} className="flex items-center">
                    <CheckIcon />
                    <div className="ml-3 text-16 text-content">{t(item)}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="my-8 px-3 grid grid-cols-2 gap-10">
              {generateArr(8).map((faq, index) => (
                <div key={index}>
                  <div className="text-18 text-[#4C4CC3] font-semibold">
                    {t(`Q${faq}`)}
                  </div>
                  <div className="pt-2 text-14 leading-24 text-content">
                    {t(`A${faq}`)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

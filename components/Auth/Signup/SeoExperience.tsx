import Axios from "@/utils/axios";
import { AcademicCapIcon, BanknotesIcon } from "@heroicons/react/24/outline";
import { message, Radio } from "antd";
import clsx from "clsx";
import {useTranslations} from "next-intl";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import FormButton from "../../Customized/FormButton";
import { useShared } from "@/context/SharedContext";

const knowledgeLevels = [
  { label: "Very low knowledge", value: "LOW" },
  { label: "Basic knowledge", value: "BASIC" },
  { label: "Advanced knowledge", value: "ADVANCED" },
  { label: "Expert knowledge", value: "EXPERT" },
];

const seoToolOptions = [
  {
    label: "Free SEO tools (e.g., Google Analytics, Google Search Console)",
    value: "FREE_TOOLS",
  },
  {
    label: "Paid SEO tools (e.g., Ahrefs, SEMrush, Moz, Screaming Frog)",
    value: "PAID_TOOLS",
  },
  {
    label: "I don’t use any SEO tools",
    value: "NONE",
  },
];

export default function SeoExperience() {
  const { t } = useTranslation("global");
  const { customer, setCustomer } = useShared();
  const router = useRouter();

  const [knowledgeLevel, setKnowledgeLevel] = useState<string>("");
  const [toolsUsed, setToolsUsed] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleSubmitClick = () => {
    if (!knowledgeLevel || !toolsUsed) {
      return message.info(
        "Please answer both SEO questions before continuing."
      );
    }
    setIsSubmitting(true);
  };

  const handleSubmit = async () => {
    let res = await Axios.post("/api/auth/set-experience", {
      SEO_KNOWLEDGE: knowledgeLevel,
      SEO_TOOLS_USED: toolsUsed,
    }).then((res) => res.data);

    if (!!res.error) {
      message.error(`${t(res.error.message)}`);
    } else {
      setCustomer({
        ...customer,
        SEO_KNOWLEDGE: knowledgeLevel,
        SEO_TOOLS_USED: toolsUsed,
      });
      router.push("/products-interest");
    }
  };

  useEffect(() => {
    if (isSubmitting) {
      handleSubmit();
    }
  }, [isSubmitting]);

  return (
    <div className="max-w-[655px] text-center flex flex-col items-center justify-center">
      <div className="h-[56px] w-[56px] bg-secondary rounded-lg flex items-center justify-center">
        <AcademicCapIcon className="h-[28px] w-[28px]" />
      </div>

      <div className="mt-8 text-[30px] leading-[38px] font-semibold text-content">
        {t("SEO Experience")}
      </div>
      <div className="mt-3 mb-8 text-16 leading-24 text-content">
        {t("Help us understand your SEO experience")}
      </div>

      <div className="w-full py-6 px-6 text-left border rounded-lg shadow-sm">
        {/* SEO Knowledge */}
        <div className="mb-12">
          <div className="font-semibold text-18">
            {t("SEO and Marketing Knowledge")}
          </div>
          <div className="font-normal text-16 mt-1 mb-5">
            {t("How would you rate your SEO and marketing knowledge?")}
          </div>

          <Radio.Group
            onChange={(e) => setKnowledgeLevel(e.target.value)}
            value={knowledgeLevel}
            className="w-full"
          >
            <div className="w-full grid grid-cols-2 gap-[18px] items-center">
              {knowledgeLevels.map(({ label, value }) => (
                <div
                  key={value}
                  className="w-full px-[12px] py-[12px] rounded-lg border border-gray-200 flex items-center cursor-pointer"
                  onClick={() => setKnowledgeLevel(value)}
                >
                  <div className="mr-1">
                    <Radio value={value} />
                  </div>
                  <div>
                    <div className="text-14 text-gray-700 font-medium">
                      {t(label)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Radio.Group>
        </div>

        {/* SEO Tools */}
        <div>
          <div className="font-semibold text-18">{t("SEO Tool Usage")}</div>
          <div className="font-normal text-16 mt-1 mb-5">
            {t("Which SEO tools do you currently use?")}
          </div>

          <Radio.Group
            onChange={(e) => setToolsUsed(e.target.value)}
            value={toolsUsed}
          >
            <div className="flex flex-col gap-[18px] items-center">
              {seoToolOptions.map(({ label, value }) => (
                <div
                  key={value}
                  className="w-full px-[12px] py-[12px] rounded-lg border border-gray-200 flex items-center cursor-pointer"
                  onClick={() => setToolsUsed(value)}
                >
                  <div className="mr-1">
                    <Radio value={value} />
                  </div>
                  <div>
                    <div className="text-14 text-gray-700 font-medium">
                      {t(label)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Radio.Group>
        </div>
      </div>

      <FormButton
        loading={isSubmitting}
        onClick={handleSubmitClick}
        className={clsx(
          "mt-12 text-14 h-[40px] w-full max-w-[360px] font-semibold rounded-lg flex justify-center items-center bg-primary text-white"
        )}
      >
        {t("Continue")}
      </FormButton>
    </div>
  );
}

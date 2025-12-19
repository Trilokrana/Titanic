import Axios from "@/utils/axios";
import { AcademicCapIcon, BanknotesIcon } from "@heroicons/react/24/outline";
import { message, Radio } from "antd";
import { cn } from "@/utils/cn";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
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
    label: "free_seo_tools",
    value: "FREE_TOOLS",
  },
  {
    label: "paid_seo_tools",
    value: "PAID_TOOLS",
  },
  {
    label: "no_seo_tools",
    value: "NONE",
  },
];

export default function SeoExperience() {
  const t = useTranslations("SEO");
  const [messageApi, contextHolder] = message.useMessage();
  const { customer, setCustomer } = useShared();
  const router = useRouter();

  const [knowledgeLevel, setKnowledgeLevel] = useState<string>("");
  const [toolsUsed, setToolsUsed] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleSubmitClick = () => {
    if (!knowledgeLevel || !toolsUsed) {
      messageApi.info("Please answer both SEO questions before continuing.");
      return;
    }
    setIsSubmitting(true);
  };

  const handleSubmit = async () => {
    try {
      let res = await Axios.post("/api/auth/set-experience", {
        SEO_KNOWLEDGE: knowledgeLevel,
        SEO_TOOLS_USED: toolsUsed,
      });

      if (res.data?.success) {
        setCustomer({
          ...customer,
          SEO_KNOWLEDGE: knowledgeLevel,
          SEO_TOOLS_USED: toolsUsed,
        });
        router.push("/products-interest");
      } else {
        message.error(res.data?.message || "Failed to update SEO experience");
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || "An error occurred");
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (isSubmitting) {
      handleSubmit();
    }
  }, [isSubmitting]);

  return (
    <div className="flex max-w-[655px] flex-col items-center justify-center text-center">
      {contextHolder}
      <div className="bg-secondary flex h-[56px] w-[56px] items-center justify-center rounded-lg">
        <AcademicCapIcon className="h-[28px] w-[28px]" />
      </div>

      <div className="text-content mt-8 text-[30px] leading-[38px] font-semibold">
        {t("SEO Experience")}
      </div>
      <div className="text-16 text-content mt-3 mb-8 leading-5">
        {t("Help us understand your SEO experience")}
      </div>

      <div className="w-full rounded-lg border px-6 py-6 text-left shadow-sm mb-10">
        {/* SEO Knowledge */}
        <div className="mb-12">
          <div className="text-18 font-semibold">
            {t("SEO and Marketing Knowledge")}
          </div>
          <div className="text-16 mt-1 mb-5 font-normal">
            {t("How would you rate your SEO and marketing knowledge?")}
          </div>

          <Radio.Group
            onChange={(e) => setKnowledgeLevel(e.target.value)}
            value={knowledgeLevel}
            className="w-full"
          >
            <div className="grid w-full grid-cols-2 items-center gap-[18px]">
              {knowledgeLevels.map(({ label, value }) => (
                <div
                  key={value}
                  className="flex w-full cursor-pointer items-center rounded-lg border border-gray-200 px-[12px] py-[12px]"
                  onClick={() => setKnowledgeLevel(value)}
                >
                  <div className="mr-1">
                    <Radio value={value} />
                  </div>
                  <div>
                    <div className="text-14 font-medium text-gray-700">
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
          <div className="text-18 font-semibold">{t("SEO Tool Usage")}</div>
          <div className="text-16 mt-1 mb-5 font-normal">
            {t("Which SEO tools do you currently use?")}
          </div>

          <Radio.Group
            onChange={(e) => setToolsUsed(e.target.value)}
            value={toolsUsed}
          >
            <div className="flex flex-col items-center gap-[18px]">
              {seoToolOptions.map(({ label, value }) => (
                <div
                  key={value}
                  className="flex w-full cursor-pointer items-center rounded-lg border border-gray-200 px-[12px] py-[12px]"
                  onClick={() => setToolsUsed(value)}
                >
                  <div className="mr-1">
                    <Radio value={value} />
                  </div>
                  <div>
                    <div className="text-14 font-medium text-gray-700">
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
        className={cn(
          "text-14 bg-primary mt-0 flex h-[40px] w-full max-w-[360px] items-center justify-center rounded-lg font-semibold text-white"
        )}
      >
        {t("Continue")}
      </FormButton>
    </div>
  );
}

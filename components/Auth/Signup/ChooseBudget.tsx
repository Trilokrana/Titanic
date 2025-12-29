import Axios from "@/utils/axios";
import { BanknotesIcon } from "@heroicons/react/24/outline";
import { Slider } from "antd";
import { cn } from "@/utils/cn";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { useEffect, useState } from "react";
import styled from "styled-components";
import FormButton from "../../Customized/FormButton";
import { useShared } from "@/context/SharedContext";
import { useMessage } from "@/hooks/useMessage";

const CustomSlider = styled(Slider)`
  width: 100%;

  & .ant-slider-rail,
  & .ant-slider-track,
  & .ant-slider-step {
    height: 10px !important;
    border-radius: 6px !important;
  }

  & .ant-slider-handle {
    inset-block-start: 3px !important;

    &::after {
      box-shadow: 0 0 0 4px #4c4cc3;
      width: 12px;
      height: 12px;
      inset-inline-start: -1px;
      inset-block-start: -1px;
    }
  }
`;

const budgetOptions = [
  { labelKey: "Up to €1,000", value: "UP_TO_1000" },
  { labelKey: "€1,000 – €3,000", value: "1000_TO_3000" },
  { labelKey: "€3,000 – €5,000", value: "3000_TO_5000" },
  { labelKey: "€5,000 – €10,000", value: "5000_TO_10000" },
  { labelKey: "€10,000 – €50,000", value: "10000_TO_50000" },
  { labelKey: "€50,000 – €100,000", value: "50000_TO_100000" },
  { labelKey: "More than €100,000", value: "MORE_THAN_100000" },
];

export default function ChooseBudget() {
  const t = useTranslations("ChooseIndustry");
  const lang = useLocale();
  const { customer, setCustomer } = useShared();

  const budgetOptionsWithLabels = budgetOptions.map((opt) => ({
    ...opt,
    label: t(opt.labelKey),
  }));

  const router = useRouter();
  const [budgetVal, setBudgetVal] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const message = useMessage();

  const handleSelect = (val: string) => {
    setBudgetVal(val);
  };

  const handleSubmitClick = () => {
    if (!budgetVal?.length) {
      return message.info(t("Please select an option before continuing"));
    }

    if (!isSubmitting) {
      setIsSubmitting(true);
    }
  };

  const handleSubmit = async () => {
    try {
      let res = await Axios.post("/api/auth/set-budget", {
        BUDGET: budgetVal,
      });

      if (res.data?.success) {
        setCustomer({
          ...customer,
          NEW_BUDGET: budgetVal,
        });
        router.push("/seo-experience");
      } else {
        message.error(res.data?.message || t("Failed to update budget"));
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || t("An error occurred"));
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
      <div className="bg-secondary flex h-[56px] w-[56px] items-center justify-center rounded-lg">
        <BanknotesIcon className="h-[28px] w-[28px]" />
      </div>

      <div className="text-content mt-8 text-[30px] leading-[38px] font-semibold">
        {t("Monthly Marketing Budget")}
      </div>
      <div className="text-16 text-content mt-3 mb-8 leading-5">
        {t("How much do you invest in marketing and advertising monthly")}
      </div>

      <div className="w-full px-4 mb-15">
        <div className="flex flex-wrap justify-center gap-3">
          {budgetOptionsWithLabels.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => handleSelect(opt.value)}
              className={cn(
                "cursor-pointer rounded-full border px-4 py-2 transition duration-200",
                budgetVal === opt.value
                  ? "border-primary bg-primary text-background bg-opacity-5 shadow-sm"
                  : "border-gray-300 hover:shadow-sm"
              )}
            >
              <span className="text-14">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      <FormButton
        loading={isSubmitting}
        onClick={handleSubmitClick}
        className={cn(
          "text-14 bg-primary mt-12 flex h-[40px] w-full max-w-[360px] items-center justify-center rounded-lg font-semibold text-white!"
        )}
      >
        {t("Continue")}
      </FormButton>
    </div>
  );
}

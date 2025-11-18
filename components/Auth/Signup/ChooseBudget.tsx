import Axios from "@/utils/axios";
import { BanknotesIcon } from "@heroicons/react/24/outline";
import { message, Slider } from "antd";
import clsx from "clsx";
import {useTranslations} from "next-intl";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import styled from "styled-components";
import FormButton from "../../Customized/FormButton";
import { useShared } from "@/context/SharedContext";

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
  { label: "Up to €1,000", value: "UP_TO_1000" },
  { label: "€1,000 – €3,000", value: "1000_TO_3000" },
  { label: "€3,000 – €5,000", value: "3000_TO_5000" },
  { label: "€5,000 – €10,000", value: "5000_TO_10000" },
  { label: "€10,000 – €50,000", value: "10000_TO_50000" },
  { label: "€50,000 – €100,000", value: "50000_TO_100000" },
  { label: "More than €100,000", value: "MORE_THAN_100000" },
];

export default function ChooseBudget() {
  const { t, lang } = useTranslation("global");
  const { customer, setCustomer } = useShared();

  const router = useRouter();
  const [budgetVal, setBudgetVal] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleSelect = (val: string) => {
    setBudgetVal(val);
  };

  const handleSubmitClick = () => {
    if (!budgetVal?.length) {
      return message.info("Please select an option before continuing.");
    }

    if (!isSubmitting) {
      setIsSubmitting(true);
    }
  };

  const handleSubmit = async () => {
    let res = await Axios.post("/api/auth/set-budget", {
      BUDGET: budgetVal,
    }).then((res) => res.data);

    if (!!res.error) {
      message.error(`${t(res.error.message)}`);
    } else {
      setCustomer({
        ...customer,
        NEW_BUDGET: budgetVal,
      });
      router.push("/seo-experience");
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
        <BanknotesIcon className="h-[28px] w-[28px]" />
      </div>

      <div className="mt-8 text-[30px] leading-[38px] font-semibold text-content">
        {/* {t("Monthly Linkbuilding Budget")} */}
        Monthly Marketing Budget
      </div>
      <div className="mt-3 mb-8 text-16 leading-24 text-content">
        {/* {t("Please select what most closely applies to you:")} */}
        How much do you invest in marketing and advertising monthly (including
        SEO, social media, ads, etc.)?
      </div>

      <div className="w-full px-4">
        <div className="flex flex-wrap justify-center gap-3">
          {budgetOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => handleSelect(opt.value)}
              className={clsx(
                "cursor-pointer px-4 py-2 border rounded-full transition duration-200",
                budgetVal === opt.value
                  ? "border-primary shadow-sm bg-primary bg-opacity-5"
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
        className={clsx(
          "mt-12 text-14 h-[40px] w-full max-w-[360px] font-semibold rounded-lg flex justify-center items-center bg-primary text-white"
        )}
      >
        {t("Continue")}
      </FormButton>
    </div>
  );
}

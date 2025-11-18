import Axios from "@/utils/axios";
import {
  AdjustmentsHorizontalIcon,
  BanknotesIcon,
} from "@heroicons/react/24/outline";
import { message } from "antd";
import clsx from "clsx";
import {useTranslations} from "next-intl";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import FormButton from "../../Customized/FormButton";
import { useShared } from "@/context/SharedContext";

// Display labels with internal short codes
const interestOptions = [
  { label: "Backlinks", value: "BACKLINKS" },
  { label: "Local SEO", value: "LOCAL_SEO" },
  { label: "SEO Content", value: "SEO_CONTENT" },
  { label: "Digital PR", value: "DIGITAL_PR" },
  { label: "Custom SEO Support", value: "CUSTOM_SEO_SUPPORT" },
  { label: "SEO Analysis", value: "SEO_ANALYSIS" },
  { label: "GEO", value: "GEO" },
  { label: "I am unsure / I don’t know", value: "UNSURE" },
];

export default function ChooseInterests() {
  const { t } = useTranslation("global");
  const { customer, setCustomer } = useShared();

  const router = useRouter();
  const [interests, setInterests] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const toggleSelection = (val: string) => {
    setInterests((prev) =>
      prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]
    );
  };

  const handleSubmitClick = () => {
    if (interests.length === 0) {
      message.info("Please select at least one interest before continuing.");
      return;
    }
    setIsSubmitting(true);
  };

  const handleSubmit = async () => {
    const res = await Axios.post("/api/auth/set-interests", {
      INTERESTS: interests,
    }).then((res) => res.data);

    if (!!res.error) {
      console.log(res.error);
      message.error(`${t(res.error.message)}`);
    } else {
      setCustomer({
        ...customer,
        INTERESTS: interests,
      });
      router.push("/referral-source");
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
        <AdjustmentsHorizontalIcon className="h-[28px] w-[28px]" />
      </div>

      <div className="mt-8 text-[30px] leading-[38px] font-semibold text-content">
        {t("Your Interests")}
      </div>
      <div className="mt-3 mb-8 text-16 leading-24 text-content">
        {t("Which of our services are you interested in?")}
      </div>

      <div className="w-full px-4">
        <div className="flex flex-wrap justify-center gap-3">
          {interestOptions.map(({ label, value }) => (
            <button
              key={value}
              type="button"
              onClick={() => toggleSelection(value)}
              className={clsx(
                "cursor-pointer px-4 py-2 border rounded-full transition duration-200 text-left",
                interests.includes(value)
                  ? "border-primary shadow-sm bg-primary bg-opacity-5"
                  : "border-gray-300 hover:shadow-sm"
              )}
            >
              <span className="text-14">{t(label)}</span>
            </button>
          ))}
        </div>
      </div>

      <FormButton
        loading={isSubmitting}
        onClick={handleSubmitClick}
        className="mt-12 text-14 h-[40px] w-full max-w-[360px] font-semibold rounded-lg flex justify-center items-center bg-primary text-white"
      >
        {t("Continue")}
      </FormButton>
    </div>
  );
}

import Axios from "@/utils/axios";
import {
  AdjustmentsHorizontalIcon,
  BanknotesIcon,
} from "@heroicons/react/24/outline";
import { cn } from "@/utils/cn";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { useEffect, useState } from "react";
import FormButton from "../../Customized/FormButton";
import { useShared } from "@/context/SharedContext";
import { useMessage } from "@/hooks/useMessage";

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
  const t = useTranslations("ProductInterset");
  const { customer, setCustomer } = useShared();

  const router = useRouter();
  const [interests, setInterests] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const message = useMessage();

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
    try {
      const res = await Axios.post("/api/auth/set-interests", {
        INTERESTS: interests,
      });

      if (res.data?.success) {
        setCustomer({
          ...customer,
          INTERESTS: interests,
        });
        router.push("/referral-source");
      } else {
        message.error(res.data?.message || "Failed to update interests");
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
      <div className="bg-secondary flex h-[56px] w-[56px] items-center justify-center rounded-lg">
        <AdjustmentsHorizontalIcon className="h-[28px] w-[28px]" />
      </div>

      <div className="text-content mt-8 text-[30px] leading-[38px] font-semibold">
        {t("Your Interests")}
      </div>
      <div className="text-16 text-content mt-3 mb-8 leading-5">
        {t("Which of our services are you interested in?")}
      </div>

      <div className="w-full px-4 mb-12">
        <div className="flex flex-wrap justify-center gap-3">
          {interestOptions.map(({ label, value }) => (
            <button
              key={value}
              type="button"
              onClick={() => toggleSelection(value)}
              className={cn(
                "cursor-pointer rounded-full border px-4 py-2 text-left transition duration-200",
                interests.includes(value)
                  ? "border-primary bg-primary text-background bg-opacity-5 shadow-sm"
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
        className="text-14 bg-primary mt-0 flex h-[40px] w-full max-w-[360px] items-center justify-center rounded-lg font-semibold text-white!"
      >
        {t("Continue")}
      </FormButton>
    </div>
  );
}

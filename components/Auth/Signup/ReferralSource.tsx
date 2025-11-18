import Axios from "@/utils/axios";
import { MegaphoneIcon, UserGroupIcon } from "@heroicons/react/24/outline";
import { message } from "antd";
import clsx from "clsx";
import {useTranslations} from "next-intl";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import FormButton from "../../Customized/FormButton";
import Input from "@/components/Customized/Input";
import { useShared } from "@/context/SharedContext";

const referralOptions = [
  { label: "E-mail", value: "EMAIL" },
  { label: "Google", value: "GOOGLE" },
  { label: "LinkedIn", value: "LINKEDIN" },
  { label: "Instagram", value: "INSTAGRAM" },
  { label: "Facebook", value: "FACEBOOK" },
  { label: "TikTok", value: "TIKTOK" },
  { label: "AI chatbots", value: "AI_CHATBOTS" },
  { label: "YouTube", value: "YOUTUBE" },
  { label: "Referral / Word of mouth", value: "REFERRAL" },
  { label: "Other (please specify)", value: "OTHER" },
];

export default function ReferralSource() {
  const { t } = useTranslation("global");
  const { customer, setCustomer } = useShared();

  const router = useRouter();

  const [sources, setSources] = useState<string[]>([]);
  const [otherText, setOtherText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleSelection = (val: string) => {
    setSources((prev) =>
      prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]
    );
  };

  const handleSubmitClick = () => {
    if (sources.length === 0) {
      message.info("Please select at least one option before continuing.");
      return;
    }

    if (sources.includes("OTHER") && otherText.trim() === "") {
      message.info('Please specify your referral source in the "Other" field.');
      return;
    }

    setIsSubmitting(true);
  };

  const handleSubmit = async () => {
    const payload = {
      SOURCES: sources,
      OTHER_SOURCE: sources.includes("OTHER") ? otherText : undefined,
    };

    const res = await Axios.post("/api/auth/set-referral-source", payload).then(
      (res) => res.data
    );

    if (res.error) {
      console.error(res.error);
      message.error(`${t(res.error.message)}`);
      setIsSubmitting(false);
    } else {
      setCustomer({
        ...customer,
        SOURCES: sources,
        // @ts-ignore
        OTHER_SOURCE: sources.includes("OTHER") ? otherText : null,
      });
      router.push("/dashboard");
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
        <MegaphoneIcon className="h-[28px] w-[28px]" />
      </div>

      <div className="mt-8 text-[30px] leading-[38px] font-semibold text-content">
        {t("How did you find us?")}
      </div>
      <div className="mt-3 mb-8 text-16 leading-24 text-content">
        {t("We'd love to know where you first heard about us.")}
      </div>

      <div className="w-full px-4">
        <div className="flex flex-wrap justify-center gap-3">
          {referralOptions.map(({ label, value }) => (
            <button
              key={value}
              type="button"
              onClick={() => toggleSelection(value)}
              className={clsx(
                "cursor-pointer px-4 py-2 border rounded-full transition duration-200",
                sources.includes(value)
                  ? "border-primary shadow-sm bg-primary bg-opacity-5"
                  : "border-gray-300 hover:shadow-sm"
              )}
            >
              <span className="text-14">{t(label)}</span>
            </button>
          ))}
        </div>

        {sources.includes("OTHER") && (
          <Input
            autoFocus
            placeholder={t("Please specify") + "..."}
            value={otherText}
            onChange={(e) => setOtherText(e.target.value)}
            className="mt-4 max-w-[360px] mx-auto"
          />
        )}
      </div>

      <FormButton
        loading={isSubmitting}
        onClick={handleSubmitClick}
        className="mt-12 text-14 h-[40px] w-full max-w-[360px] font-semibold rounded-lg flex justify-center items-center bg-primary text-white"
      >
        {t("Complete registration!")}
      </FormButton>
    </div>
  );
}

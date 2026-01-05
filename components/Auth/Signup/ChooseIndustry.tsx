import { SearchIconWIthBars } from "@/components/Icons";
import { New_Industries } from "@/data/industries";
import Axios from "@/utils/axios";
import { Radio, RadioChangeEvent } from "antd";
import { cn } from "@/utils/cn";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { useEffect, useState } from "react";
import FormButton from "../../Customized/FormButton";
import { useShared } from "@/context/SharedContext";
import { useMessage } from "@/hooks/useMessage";

export default function ChooseIndustry() {
  const t = useTranslations("ChooseIndustry");
  const { customer, setCustomer } = useShared();

  const router = useRouter();
  const [selectedIndustry, setSelectedIndustry] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const message = useMessage();

  const onIndustryChange = (e: RadioChangeEvent) => {
    setSelectedIndustry(e.target.value);
  };

  const handleSubmitClick = () => {
    if (!selectedIndustry?.length) {
      return message.info(t("Please select an option before continuing"));
    }

    if (!isSubmitting) {
      setIsSubmitting(true);
    }
  };

  const handleSubmit = async () => {
    try {
      let res = await Axios.post("/api/auth/set-company-type", {
        COMPANY_TYPE: selectedIndustry,
      });

      if (res.data?.success) {
        setCustomer({
          ...customer,
          COMPANY_TYPE: selectedIndustry,
        });
        if (selectedIndustry?.includes("PUBLISHER/MEDIA_COMPANY")) {
          router.push("/dashboard");
        } else {
          router.push("/choose-budget");
        }
      } else {
        message.error(res.data?.message || t("Failed to update company type"));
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
    <div className="flex flex-col items-center justify-center">
      <div className="bg-secondary flex h-[56px] w-[56px] items-center justify-center rounded-lg">
        <SearchIconWIthBars className="h-[28px] w-[28px]" />
      </div>

      <div className="text-content mt-8 text-[30px] leading-[38px] font-semibold">
        {t("Company Type")}
      </div>
      <div className="text-16 text-content mt-3 mb-8 leading-5">
        {t("Please select the company type that best fits your business:")}
      </div>

      <Radio.Group onChange={onIndustryChange} value={selectedIndustry}>
        <div className="flex flex-col items-center gap-[18px] mb-5">
          {New_Industries.map((item, index) => (
            <div
              key={index}
              onClick={() => setSelectedIndustry(item.value)}
              className="flex w-full cursor-pointer items-center rounded-2xl border border-gray-200 p-[16px]"
            >
              <div className="mr-2">
                <Radio value={item.value} className="scale-110" />
              </div>

              <div>
                <div className="text-16 font-semibold text-gray-700">
                  {t(item.industry)}
                </div>
                <div className="text-16 text-gray-600">
                  {t(item.description)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Radio.Group>
      <FormButton
        loading={isSubmitting}
        disabled={!selectedIndustry?.length}
        onClick={handleSubmitClick}
        className={cn(
          "text-14 bg-primary mt-6 flex h-[40px] w-full max-w-[360px] items-center justify-center rounded-lg font-semibold text-white!",
          {
            "opacity-70": !selectedIndustry?.length,
          }
        )}
      >
        {t("Continue")}
      </FormButton>
    </div>
  );
}

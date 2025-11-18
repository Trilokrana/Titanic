import { SearchIconWIthBars } from "@/components/Icons";
import { New_Industries } from "@/data/industries";
import Axios from "@/utils/axios";
import { message, Radio, RadioChangeEvent } from "antd";
import clsx from "clsx";
import {useTranslations} from "next-intl";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import FormButton from "../../Customized/FormButton";
import { useShared } from "@/context/SharedContext";

export default function ChooseIndustry() {
  const { t } = useTranslation("global");
  const { customer, setCustomer } = useShared();

  const router = useRouter();
  const [selectedIndustry, setSelectedIndustry] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const onIndustryChange = (e: RadioChangeEvent) => {
    setSelectedIndustry(e.target.value);
  };

  const handleSubmitClick = () => {
    if (!selectedIndustry?.length) {
      return message.info("Please select an option before continuing.");
    }

    if (!isSubmitting) {
      setIsSubmitting(true);
    }
  };

  const handleSubmit = async () => {
    let res = await Axios.post("/api/auth/set-company-type", {
      COMPANY_TYPE: selectedIndustry,
    }).then((res) => res.data);

    if (!!res.error) {
      message.error(`${t(res.error.message)}`);
    } else {
      setCustomer({
        ...customer,
        COMPANY_TYPE: selectedIndustry,
      });
      if (selectedIndustry?.includes("PUBLISHER/MEDIA_COMPANY")) {
        router.push("/dashboard");
      } else {
        router.push("/choose-budget");
      }
    }
  };

  useEffect(() => {
    if (isSubmitting) {
      handleSubmit();
    }
  }, [isSubmitting]);

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="h-[56px] w-[56px] bg-secondary rounded-lg flex items-center justify-center">
        <SearchIconWIthBars className="h-[28px] w-[28px]" />
      </div>

      <div className="mt-8 text-[30px] leading-[38px] font-semibold text-content">
        {/* {t("Select industry")} */}
        Company Type
      </div>
      <div className="mt-3 mb-8 text-16 leading-24 text-content">
        {/* {t("Please select what most closely applies to you:")} */}
        Please select the company type that best fits your business:
      </div>

      <Radio.Group onChange={onIndustryChange} value={selectedIndustry}>
        <div className="flex flex-col gap-[18px] items-center">
          {New_Industries.map((item, index) => (
            <div
              key={index}
              onClick={() => setSelectedIndustry(item.value)}
              className="w-full p-[16px] rounded-2xl border border-gray-200 flex items-center cursor-pointer"
            >
              <div className="mr-2">
                <Radio value={item.value} className="scale-110" />
              </div>

              <div>
                <div className="text-16 text-gray-700 font-semibold">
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
        className={clsx(
          "mt-6 text-14 h-[40px] w-full max-w-[360px] font-semibold rounded-lg flex justify-center items-center bg-primary text-white",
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

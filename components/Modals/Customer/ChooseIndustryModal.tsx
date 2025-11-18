import { useShared } from "@/context/SharedContext";
import { Industries } from "@/data/industries";
import Axios from "@/utils/axios";
import { Radio, RadioChangeEvent, message } from "antd";
import clsx from "clsx";
import { ModalProps } from "flowbite-react";
import useTranslation from "next-translate/useTranslation";
import { useEffect, useState } from "react";
import FormButton from "../../Customized/FormButton";
import PopupModal from "../Others/PopupModal";

interface ChooseIndustryModalProps extends ModalProps {}

export default function ChooseIndustryModal({}: ChooseIndustryModalProps) {
  const { t } = useTranslation("global");
  const { customer, setCustomer } = useShared();
  const [open, setOpen] = useState(false);
  const [selectedIndustry, setSelectedIndustry] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const onIndustryChange = (e: RadioChangeEvent) => {
    setSelectedIndustry(e.target.value);
  };

  const handleSubmitClick = () => {
    if (!isSubmitting) {
      setIsSubmitting(true);
    }
  };

  const handleSubmit = async () => {
    let res = await Axios.post("/api/auth/set-industry", {
      INDUSTRY: selectedIndustry,
    }).then((res) => res.data);

    if (!!res.error) {
      console.log(res.error);
      message.error(`${t(res.error.message)}`);
    }

    setOpen(false);
    setCustomer({ ...customer, INDUSTRY: selectedIndustry });
    message.success(`${t("RESPONSE_COLLECTED")}`);
  };

  useEffect(() => {
    if (isSubmitting) {
      handleSubmit();
    }
  }, [isSubmitting]);

  useEffect(() => {
    if (["REGISTERED", "CUSTOMER"].includes(customer?.STATUS)) {
      if (customer.INDUSTRY === null && customer.COMPANY_TYPE == null) {
        setTimeout(() => {
          setOpen(true);
        }, 3000);
      }
    }
  }, [customer]);

  return (
    <PopupModal
      open={open}
      closable={false}
      className="max-w-[520px!important]"
      noDivider
      header={
        <div className={clsx("text-20 font-semibold ")}>
          {t("A quick question and we will continue immediately")}
        </div>
      }
    >
      <div className="mt-3 mb-7 text-16 text-gray-600">
        {t("Please choose which one best applies to you")}
      </div>

      <Radio.Group onChange={onIndustryChange} value={selectedIndustry}>
        <div className="flex flex-col gap-[18px] items-center">
          {Industries.map((item, index) => (
            <div
              key={index}
              onClick={() => setSelectedIndustry(item.industry)}
              className="w-full p-[16px] rounded-2xl border border-gray-200 flex items-center cursor-pointer"
            >
              <div className="mr-2">
                <Radio value={item.industry} className="scale-110" />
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
          "mt-6 text-14 h-[40px] w-full max-w-[520px] font-semibold rounded-lg flex justify-center items-center bg-primary text-white",
          {
            "opacity-70": !selectedIndustry?.length,
          }
        )}
      >
        Dashboard
      </FormButton>
    </PopupModal>
  );
}

import { SettingsIcon } from "@/components/Icons";
import Axios from "@/utils/axios";
import { LanguageIcon } from "@heroicons/react/24/outline";
import { Select } from "antd";
import { cn } from "@/utils/cn";
import { ModalProps } from "flowbite-react";
import setLanguage from "next-translate/setLanguage";
import useTranslation from "next-translate/useTranslation";
import PopupModal from "../Others/PopupModal";

interface LanguageModalProps extends ModalProps {}

export default function LanguageModal({ ...props }: LanguageModalProps) {
  const { t, lang } = useTranslation("global");

  const handleLanguageChange = async (newLang: string) => {
    setLanguage(newLang);
    localStorage.setItem("NEXT_LOCALE", newLang);
    // @ts-ignore
    props?.onClose();

    await Axios.post("/api/settings/change-language", {
      LANGUAGE: newLang,
    });
  };

  return (
    <PopupModal
      open={props?.show}
      onClose={props.onClose}
      header={
        <div className="flex items-center gap-5">
          <div className="p-4 border rounded-lg">
            <SettingsIcon className="h-[24px] w-[24px] stroke-content" />
          </div>
          <div>
            <div className={cn("text-18 font-semibold text-content")}>
              {t("Language")}
            </div>
          </div>
        </div>
      }
    >
      <div className="text-16 leading-24 mt-4 mb-4">
        <div className="w-full h-[45px] flex justify-center items-center border border-gray-300 text-gray-900 rounded-lg">
          <div className="ml-4 mr-1">
            <LanguageIcon className="h-[24px] w-[24px] stroke-content" />
          </div>
          <Select
            id="countries"
            size="large"
            bordered={false}
            value={lang}
            onChange={(val: any) => handleLanguageChange(val)}
            className="border-0 bg-transparent text-gray-900 text-16 leading-24 font-medium rounded-lg outline-none shadow-none focus:border-0 focus:outline-none block w-full"
            style={{ border: "none" }}
          >
            <Select.Option value="de">Deutsch</Select.Option>
            <Select.Option value="en">English</Select.Option>
          </Select>
        </div>
      </div>
    </PopupModal>
  );
}

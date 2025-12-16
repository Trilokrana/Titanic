import { SettingsIcon } from "@/components/Icons";
import Axios from "@/utils/axios";
import { LanguageIcon } from "@heroicons/react/24/outline";
import { Select } from "antd";
import { cn } from "@/utils/cn";
import { Locale, useLocale, useTranslations } from "next-intl";
import PopupModal from "../Others/PopupModal";
import { usePathname, useRouter } from "@/i18n/routing";
import { useTransition } from "react";
import { useSearchParams } from "next/navigation";

interface LanguageModalProps {
  show: boolean;
  onClose: () => void;
}

export default function LanguageModal({ ...props }: LanguageModalProps) {
  const t = useTranslations("Dashboard");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const locale = useLocale();

  const handleLanguageChange = async (newLang: string) => {
    startTransition(() => {
      router.replace(
        // @ts-expect-error -- TypeScript will validate that only known `params`
        // are used in combination with a given `pathname`. Since the two will
        // always match for the current route, we can skip runtime checks.
        { pathname, params },
        { locale: newLang as Locale }
      );
    });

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
            variant="borderless"
            value={locale}
            disabled={isPending}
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

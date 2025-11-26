import Button from "@/components/Customized/Button";
import { ShieldCheckIcon } from "@heroicons/react/24/outline";
import { useTranslations, useLocale } from "next-intl";


export default function AccountActivation() {
  const t = useTranslations("Dashboard");
const locale = useLocale();
  return (
    <div className="flex flex-col items-center justify-center">
      <div className="h-[56px] w-[56px] bg-[#4C4CC3] rounded-xl flex items-center justify-center">
        <ShieldCheckIcon stroke="#fff" className="h-[28px] w-[28px]" />
      </div>

      <div className="text-center mt-8 text-[30px] leading-[38px] font-semibold text-content">
       {t("Your account will be activated shortly!")}
      </div>
      <div className="max-w-[506px] text-center mt-3 mb-2 text-16 leading-24 text-content">
        {t.rich("Our team will check your activation request", {
          strong: (chunks) => <strong>{chunks}</strong>
        })}
      </div>
      <div className="w-full p-[32px] flex flex-col gap-[12px] rounded-xl mt-8 bg-[#F0F4F8] items-center justify-center">
        <div className="text-center text-[20px] leading-[38px] font-semibold text-content">
          {t("Book your free onboarding call")}
        </div>
        <a
          href={
          locale === "en"
              ? "https://calendly.com/d/cqkv-txq-9p9/personal-consultation"
              : "https://calendly.com/d/cpnv-wzq-ztc/personliches-beratungsgesprach"
          }
          target="_blank"
        >
          <Button type="primary" $color="#7575E5" className="h-[40px]">
            {t("Choose an appointment")}
          </Button>
        </a>
      </div>
    </div>
  );
}

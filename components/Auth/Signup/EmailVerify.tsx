import {
  AppleMailIcon,
  GmailIcon,
  MailIcon,
  OutlookIcon,
} from "@/components/Icons";
import Axios from "@/utils/axios";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/routing";
import { useMessage } from "@/hooks/useMessage";

interface EmailVerifyProps {}

export default function EmailVerify({}: EmailVerifyProps) {
  const t = useTranslations("Register");
  const lang = useLocale();
  const router = useRouter();
  const message = useMessage();

  const MailClients = [
    {
      label: t("Open Gmail"),
      url: "https://mail.google.com/mail",
      icon: <GmailIcon className="h-[20px]" />,
    },
    {
      label: t("Open Outlook Mail"),
      url: "https://outlook.office.com/mail",
      icon: <OutlookIcon />,
    },
    {
      label: t("Open Apple Mail"),
      url: "https://www.icloud.com/mail",
      icon: <AppleMailIcon />,
    },
  ];

  const handleResend = async () => {
    message.loading(`${t("INVALID_PASSWORD")}`);

    let user_email = localStorage.getItem("user_email");

    if (!!user_email) {
      try {
        await Axios.post("/api/auth/resend-email", {
          email: user_email,
        });
        message.success(`${t("EMAIL_SENT")}`);
      } catch (error: any) {
        message.error(
          error.response?.data?.message || "Failed to resend email"
        );
      }
    } else {
      message.error(`${t("REGISTER_WENT_WRONG")}`);

      setTimeout(() => {
        router.push("/register");
      }, 2000);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="h-[56px] w-[56px] bg-secondary rounded-lg flex items-center justify-center">
        <MailIcon stroke="#344054" className="h-[28px] w-[28px]" />
      </div>

      <div className="text-center mt-8 text-[30px] leading-[38px] font-semibold text-content">
        {t("Confirm your email now!")}
      </div>
      <div className="text-center mt-3 md:mb-2 text-16 max-w-[410] leading-5 text-content">
        {t("Sent email, please confirm")}
      </div>

      <div className="text-14 text-content my-3 md:my-8 text-center">
        {t("Didn't receive an email?")}{" "}
        <button
          onClick={handleResend}
          className="text-primary font-semibold pl-1"
        >
          {t("Send it again!")}
        </button>
      </div>

      <Link
        href="/register"
        className="flex items-center text-content text-14 font-semibold gap-2"
      >
        <ArrowLeftIcon className="h-[20px] w-[20px]" />
        <span>{t("One step back")}</span>
      </Link>

      <div className="mt-[60px] md:mt-8 flex flex-col md:flex-row items-center justify-center gap-5">
        {MailClients.map((client, index) => (
          <Link target="_blank" key={index} href={client.url}>
            <div className="h-[40px] p-[10px] gap-[10px] bg-secondary rounded flex items-center justify-center">
              {client.icon}
              <span className="text-12 text-[#294172] leading-18 font-medium">
                {client.label}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

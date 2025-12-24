import {
  AppleMailIcon,
  GmailIcon,
  MailIcon,
  OutlookIcon,
} from "@/components/Icons";
import Axios from "@/utils/axios";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import {useLocale, useTranslations} from "next-intl";
import { Link } from "@/i18n/routing";
import { useRouter } from "@/i18n/routing"
import { useEffect } from "react";
import { useMessage } from "@/hooks/useMessage";

export default function EmailPasswordVerify() {
  const t = useTranslations("ResetPasswordSent");
  const lang = useLocale();
  const Router = useRouter();
  const message = useMessage();

  const MailClients = [
    {
      label: "Open Gmail",
      url: "https://mail.google.com/mail",
      icon: <GmailIcon className="h-[20px]" />,
    },
    {
      label: "Open Outlook Mail",
      url: "https://outlook.office.com/mail",
      icon: <OutlookIcon />,
    },
    {
      label: "Open Apple Mail",
      url: "https://www.icloud.com/mail",
      icon: <AppleMailIcon />,
    },
  ];

  const handleResend = async () => {
    message.loading(`${t("INVALID_PASSWORD")}`);

    let user_email = localStorage.getItem("user_email");

    try {
      let res = await Axios.post("/api/auth/forgot-password", {
        email: user_email,
      });

      if (res.data?.success) {
        message.success(`${t("EMAIL_SENT")}`);
      } else {
        message.error(res.data?.message || "Failed to send reset link");
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || "An error occurred");
    }
  };

  useEffect(() => {
    let user_email = localStorage.getItem("user_email");

    if (!!!user_email) {
      Router.push("/register");
    }
  }, []);

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="h-[56px] w-[56px] bg-secondary rounded-lg flex items-center justify-center">
        <MailIcon stroke="#344054" className="h-[28px] w-[28px]" />
      </div>

      <div className="mt-8 text-[30px] leading-[38px] font-semibold text-content">
        {t("Check your inbox")}
      </div>
      <div className="text-center mt-3 mb-2 text-16 leading-5 text-content">
        {t(
          "We have sent you an email Open this email and click on the link to set a new password"
        )}
      </div>

      <div className="text-14 text-content my-8 text-center">
        {t("Didn't receive an email?")}{" "}
        <button
          onClick={handleResend}
          className="text-primary font-semibold pl-1"
        >
          {t("Send it again!")}
        </button>
      </div>

      <Link
        href="/send-reset-link"
        className="flex items-center text-content text-14 font-semibold gap-2"
      >
        <ArrowLeftIcon className="h-[20px] w-[20px]" />
        <span>{t("One step back")}</span>
      </Link>

      <div className="mt-8 flex items-center justify-center gap-5">
        {MailClients.map((client, index) => (
          <Link target="_blank" key={index} href={client.url}>
            <div className="h-[40px] p-[10px] gap-[10px] bg-secondary rounded flex items-center justify-center">
              {client.icon}
              <span className="text-12 text-[#294172] leading-18 font-medium">
                {t(client.label)}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

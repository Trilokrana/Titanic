'use client';
import FooterText from "@/components/Customized/FooterText";
import FormButton from "@/components/Customized/FormButton";
import PageLayout from "@/components/Layout/Others/PageLayout";
import BasicMeta from "@/components/Others/BasicMeta";
import Axios from "@/utils/axios";
import {useTranslations,  useLocale } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { useEffect, useState } from "react";
import { useMessage } from "@/hooks/useMessage";

export default function LinkExpired() {
  const t = useTranslations("LinkExpired");
  const lang = useLocale();
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const message = useMessage();

  const handleResend = async () => {
    let user_email = localStorage.getItem("user_email");

    if (!!user_email) {
      await Axios.post("/api/auth/resend-email", {
        lang,
        email: user_email,
      }).then((res) => {
        message.success(`${t("EMAIL_SENT")}`);
      });
    } else {
      message.error(`${t("REGISTER_WENT_WRONG")}`);
      setTimeout(() => {
        router.push("/register");
      }, 2000);
    }

    setLoading(false);
  };

  useEffect(() => {
    if (loading) {
      handleResend();
    }
  }, [loading]);

  useEffect(() => {
    let user_email = localStorage.getItem("user_email");

    if (!!!user_email) {
      // Router.push("/register");
    }
  }, []);

  return (
    <PageLayout hideMenu>
      <BasicMeta title="Link Expired" />

      <div className="h-[calc(90vh-65px)] w-screen flex flex-col justify-center items-start p-5 md:p-20">
        <div className="text-primary font-semibold text-16">Sorry!</div>
        <div className="text-gray-900 font-semibold text-[40px] md:text-[60px]">
          {t("This link has expired")}
        </div>
        <div className="mt-2 font-normal text-gray-600">
          {t("But don't worry - we'll be happy to send you a new one!")}
          <br />
          {t("Just click on the button")}
        </div>

        <FormButton
          loading={loading}
          onClick={() => setLoading(true)}
          className="h-[40px] md:h-[60px] w-[280px] md:w-[350px] text-14 md:text-18 leading-[28px] mt-10 font-semibold bg-primary rounded-lg px-5 text-white!"
        >
          {t("Send new confirmation mail!")}
        </FormButton>
      </div>
      <div className="p-20 pt-0 text-14">
        <FooterText />
      </div>
    </PageLayout>
  );
}

'use client'
import { GoogleIcon, UserIcon2 } from "@/components/Icons";
import { CreateAccountSchema } from "@/schema/auth";
import Axios from "@/utils/axios";
import { getLink } from "@/utils/functions";
import supabase from "@/utils/supabase";
import config from "@/utils/config";
import { Divider, message } from "antd";
import { Field, Form, Formik } from "formik";
import {useLocale, useTranslations} from "next-intl";
import { Link } from "@/i18n/routing";
import { useRouter, usePathname } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Button from "../../Customized/Button";
import FormButton from "../../Customized/FormButton";
import { cn } from "@/utils/cn";

export default function Register() {
  const t = useTranslations("Register");
  const lang = useLocale(); 
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [enableSubmit, setEnableSubmit] = useState(false);
  const [showWorkEmailError, setShowWorkEmailError] = useState(false);

  const handleSubmit = async (values: any, { resetForm }: any) => {
    if (enableSubmit) {
      await Axios.post("/api/register", { ...values, lang }).then(
        (res: any) => {
          if (!!res.data?.id) {
            localStorage.setItem("user_email", values?.email);

            router.push("/registered");
          } else {
            message.info(`${t(res.data?.message)}`);
          }

          if (res?.data?.code === "email_exists") {
            router.push("/sign-in");
          }
        }
      );
    }
  };

  const handleGoogleSignUp = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: config.host + "/choose-password",
      },
    });
  };

  // useEffect(() => {
  //   if (router.isReady && router.query?.errorType === "non_work_email") {
  //     setShowWorkEmailError(true);

  //     setTimeout(() => {
  //       router.replace(pathname);
  //     }, 1000);
  //   }
  // }, [router.query, router.isReady]);

  useEffect(() => {
    const errorType = searchParams.get("errorType");
    if (errorType === "non_work_email") {
      setShowWorkEmailError(true);

      setTimeout(() => {
        router.replace(pathname);
      }, 1000);
    }
  }, [searchParams, pathname, router]);

  return (
    <div className="flex flex-col items-center max-w-[360px]">
      <div className="h-[56px] w-[56px] bg-secondary rounded-lg flex items-center justify-center">
        <UserIcon2 className="h-[28px] w-[28px]" />
      </div>

      <div className="mt-8 text-[30px] leading-[5px] font-semibold text-content">
        {t("Register")}
      </div>
      <div className="mt-8 text-16 leading-5 text-content">
        {t("Create your account with Linkbroker now")}
      </div>

      <Formik
        initialValues={{ email: "" }}
        validationSchema={CreateAccountSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, errors, handleChange }) => (
          <Form>
            <div className="min-h-[24px] text-center mt-3 leading-5 text-red-500">
              {t(
                errors.email?.length
                  ? errors.email
                  : showWorkEmailError
                  ? "Please use your business email address only for the registration"
                  : ""
              )}
            </div>
            <div className="mt-6">
              <Field
                id="email"
                type="email"
                name="email"
                placeholder={t("Work E-Mail Address")}
                className={cn(
                  "w-full h-[40px] rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
                )}
                onChange={(e: any) => {
                  setShowWorkEmailError(false);
                  handleChange(e);
                }}
              />
            </div>
            

            <div className="my-6 mb-8 flex items-start">
              <input
                type="checkbox"
                className="border-gray-300 rounded !mt-1"
                onChange={(e) => setEnableSubmit(e.target.checked)}
              />
              <span className="text-12 leading-5 font-medium pl-3 text-content">
                {/*<Trans

                  ns="global"
                  i18nKey="Accept register terms and conditions"
                  components={[
                    <a
                      href={getLink("TC", lang)}
                      className="!text-primary underline underline-offset-4"
                    />,
                    <aborder-gray-300 rounded items-start
                      href={getLink("Privacy", lang)}
                      className="!text-primary underline underline-offset-4"
                    />,
                  ]}
                /> */}
                {t.rich("Accept register terms and conditions", {
                  a: (chunks) => (
                    <a
                      href={getLink("TC", lang)}
                      className={cn("!text-primary !underline underline-offset-4")}
                    >
                      {chunks}
                    </a>
                  ),
                  b: (chunks) => (
                    <a
                      href={getLink("Privacy", lang)}
                      className="!text-primary !underline underline-offset-4"
                    >
                      {chunks}
                    </a>
                  ),
                })}
              </span>
            </div>

            <FormButton
              loading={isSubmitting}
              type="submit"
              disabled={!enableSubmit}
              className={cn(
                "text-14 h-[40px] w-full font-semibold rounded-lg flex justify-center items-center bg-primary !text-white",
                {
                  "opacity-70": !enableSubmit,
                }
              )}
            >
              {t("Let's go!")}
            </FormButton>

            <Divider>OR</Divider>

            <Button
              icon={<GoogleIcon />}
              block
              size="large"
              onClick={handleGoogleSignUp}
            >
              Sign up with Google
            </Button>

            <div className="text-14 text-content mt-8 text-center">
              {t("Already have an account?")}{" "}
              <Link href="sign-in" className={cn("!text-primary")}>
                {t("Log in!")}
              </Link>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
}

import { InvalidIcon, PasswordIcon, ValidIcon } from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import { CompleteRegistrationSchema } from "@/schema/auth";
import Axios from "@/utils/axios";
import { generateUniqueCode } from "@/utils/functions";
import supabase from "@/utils/supabase";
import { cn } from "@/utils/cn";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { useState } from "react";
import FormButton from "../../Customized/FormButton";
import { useMessage } from "@/hooks/useMessage";

export default function ChoosePassword() {
  const t = useTranslations("Register");
  const lang = useLocale();
  const message = useMessage();

  const { user } = useShared();
  const router = useRouter();
  const [minCharsCheck, setMinCharsCheck] = useState(false);
  const [emailConsent, setEmailConsent] = useState(true);
  const [specialCharCheck, setSpecialCharCheck] = useState(false);

  const checks = (value: string) => {
    let regularExpression = /[-'/`~!#*$@_%+=.,^&(){}[\]|;:”<>?\\]/g;

    setMinCharsCheck(value.length >= 8);
    setSpecialCharCheck(regularExpression.test(value));
  };

  const SaveCustomer: any = async ({ password, emailConsent }: any) => {
    if (!!!user?.email) {
      message.error("Session expired!");
      return router.push("/register");
    }

    let ID = generateUniqueCode("LBC-");

    let values = {
      ID,
      LANGUAGE: lang,
      EMAIL_CONSENT: emailConsent,
    };

    try {
      let res = await Axios.post("/api/auth/set-password", values);

      if (res.data?.success) {
        // Continue with password update
      } else {
        message.error(res.data?.message || "Failed to save password settings");
        return;
      }
    } catch (error: any) {
      // Handle duplicate key error (retry with new ID)
      if (error.response?.data?.message?.includes("duplicate key")) {
        return await SaveCustomer({ password, emailConsent });
      }
      message.error(error.response?.data?.message || "An error occurred");
      return;
    }

    let { error } = await supabase.auth.updateUser({
      password,
    });

    if (!!error) {
      console.log(error);
      return;
    }

    localStorage.removeItem("user_email");

    router.push("/personal-information");
  };

  const handleSubmit = async ({ password }: any, { resetForm }: any) => {
    if (minCharsCheck && specialCharCheck) {
      await SaveCustomer({ password, emailConsent });
      resetForm();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="bg-secondary flex h-[56px] w-[56px] items-center justify-center rounded-lg">
        <PasswordIcon className="h-[28px] w-[28px]" />
      </div>

      <div className="text-content mt-8 text-[30px] leading-[38px] font-semibold">
        {t("Choose a password")}
      </div>
      <div className="text-16 text-content mt-3 mb-8 leading-5">
        {t("Choose a secure password for your login")}
      </div>

      <Formik
        initialValues={{ password: "", cpassword: "" }}
        validationSchema={CompleteRegistrationSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, setFieldValue }) => (
          <Form className="w-full">
            <div>
              <div className="mb-2 block">
                <label
                  htmlFor="password"
                  className="text-14 font-medium text-gray-700"
                >
                  {t("Password")}
                </label>
              </div>
              <Field
                id="password"
                type="password"
                name="password"
                autoComplete="new-password"
                placeholder="••••••••"
                className="text-14 w-[360px] h-[40px] placeholder:text-gray-300 rounded-lg border-gray-300 pl-4 shadow-none focus:border-gray-500"
                onChange={(e: any) => {
                  setFieldValue("password", e.target.value);
                  checks(e.target.value);
                }}
              />
              <ErrorMessage
                render={(m) => (
                  <div className="text-14 p-1 text-red-500">{t(m)}</div>
                )}
                name="password"
                component="div"
                className="text-14 p-1 text-red-500"
              />
            </div>

            <div className="mt-5">
              <div className="mb-2 block">
                <label
                  htmlFor="cpassword"
                  className="text-14 font-medium text-gray-700"
                >
                  {t("Confirm password")}
                </label>
              </div>
              <Field
                id="cpassword"
                type="password"
                placeholder="••••••••"
                name="cpassword"
                autoComplete="new-password"
                className="text-14 w-[360px] h-[40px] placeholder:text-gray-300 rounded-lg border-gray-300 pl-4 shadow-none focus:border-gray-500"
              />
              <ErrorMessage
                render={(m) => (
                  <div className="text-14 p-1 text-red-500">{t(m)}</div>
                )}
                name="cpassword"
                component="div"
                className="text-14 p-1 text-red-500"
              />
            </div>

            <div className="mt-5 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                {minCharsCheck ? <ValidIcon /> : <InvalidIcon />}
                <span className="text-14 text-gray-600">
                  {t("Password must have at least 8 characters")}
                </span>
              </div>
              <div className="flex items-center gap-3">
                {specialCharCheck ? <ValidIcon /> : <InvalidIcon />}
                <span className="text-14 text-gray-600">
                  {t("Use at least one special character")}
                </span>
              </div>
            </div>

            <div className="mt-8 mb-6 flex items-start">
              <input
                type="checkbox"
                className="!mt-1 ml-0.5 rounded border-gray-300"
                checked={emailConsent}
                onChange={(e) => setEmailConsent(e.target.checked)}
              />
              <span className="text-12 text-content w-[360px] pl-3 leading-5 font-medium whitespace-pre-wrap">
                {t(
                  "I would like to subscribe to the newsletter and receive regular discounts, insights, and updates"
                )}
              </span>
            </div>

            <FormButton
              loading={isSubmitting}
              type="submit"
              disabled={!specialCharCheck || !minCharsCheck}
              className={cn(
                "text-14 !bg-primary mt-4 flex h-[40px] w-full items-center justify-center rounded-lg font-semibold text-white!",
                {
                  "opacity-70": !specialCharCheck || !minCharsCheck,
                }
              )}
            >
              {t("Continue")}
            </FormButton>
          </Form>
        )}
      </Formik>
    </div>
  );
}

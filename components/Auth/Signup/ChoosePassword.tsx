import { InvalidIcon, PasswordIcon, ValidIcon } from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import { CompleteRegistrationSchema } from "@/schema/auth";
import Axios from "@/utils/axios";
import { generateUniqueCode } from "@/utils/functions";
import supabase from "@/utils/supabase";
import { message } from "antd";
import clsx from "clsx";
import { ErrorMessage, Field, Form, Formik } from "formik";
import {useTranslations} from "next-intl";
import { useRouter } from "next/router";
import { useState } from "react";
import FormButton from "../../Customized/FormButton";

export default function ChoosePassword() {
  const { t, lang } = useTranslation("global");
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

    let res = await Axios.post("/api/auth/set-password", values).then(
      (res) => res.data
    );

    if (
      res?.error?.message ===
      'duplicate key value violates unique constraint "customers_pkey"'
    ) {
      return await SaveCustomer({ password, emailConsent });
    } else if (!!res.error) {
      console.log(res.error);
      message.error(`${t(res.error.message)}`);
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
      <div className="h-[56px] w-[56px] bg-secondary rounded-lg flex items-center justify-center">
        <PasswordIcon className="h-[28px] w-[28px]" />
      </div>

      <div className="mt-8 text-[30px] leading-[38px] font-semibold text-content">
        {t("Choose a password")}
      </div>
      <div className="mt-3 mb-8 text-16 leading-24 text-content">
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
                  className="text-14 text-gray-700 font-medium"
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
                className="w-[360px] rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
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
                  className="text-14 text-gray-700 font-medium"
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
                className="w-[360px] rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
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

            <div className="mt-8 mb-6 flex">
              <input
                type="checkbox"
                className="border-gray-300 rounded mt-1 ml-0.5"
                checked={emailConsent}
                onChange={(e) => setEmailConsent(e.target.checked)}
              />
              <span className="text-12 leading-20 font-medium pl-3 text-content whitespace-pre-wrap w-[360px]">
                {t(
                  "I would like to subscribe to the newsletter and receive regular discounts, insights, and updates."
                )}
              </span>
            </div>

            <FormButton
              loading={isSubmitting}
              type="submit"
              disabled={!specialCharCheck || !minCharsCheck}
              className={clsx(
                "mt-4 text-14 h-[40px] w-full font-semibold rounded-lg flex justify-center items-center bg-primary text-white",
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

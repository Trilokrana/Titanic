import { InvalidIcon, StarsIcon, ValidIcon } from "@/components/Icons";
import { CompleteRegistrationSchema } from "@/schema/auth";
import supabase from "@/utils/supabase";
import { message } from "antd";
import clsx from "clsx";
import { ErrorMessage, Field, Form, Formik } from "formik";
import {useTranslations} from "next-intl";
import { useRouter } from "next/router";
import { useState } from "react";
import FormButton from "../../Customized/FormButton";

export default function ResetPassword() {
  const { t } = useTranslation("global");
  const router = useRouter();
  const [minCharsCheck, setMinCharsCheck] = useState(false);
  const [specialCharCheck, setSpecialCharCheck] = useState(false);

  const checks = (value: string) => {
    let regularExpression = /[-'/`~!#*$@_%+=.,^&(){}[\]|;:”<>?\\]/g;

    setMinCharsCheck(value.length >= 8);
    setSpecialCharCheck(regularExpression.test(value));
  };

  const handleSubmit = async ({ password }: any, { resetForm }: any) => {
    if (minCharsCheck && specialCharCheck) {
      let { error } = await supabase.auth.updateUser({
        password,
      });

      if (!!error) {
        message.error(error.message);
        return console.log(error);
      }

      message.success(`${t("PASSWORD_CHANGED")}`);
      router.push("/reset-password-success");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="h-[56px] w-[56px] bg-secondary rounded-lg flex items-center justify-center">
        <StarsIcon className="h-[28px] w-[28px]" />
      </div>

      <div className="mt-8 text-[30px] leading-[38px] font-semibold text-content">
        {t("Choose new password")}
      </div>
      <div className="mt-3 mb-8 text-16 leading-24 text-content">
        Wähle ein sicheres Passwort für deinen Login.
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
                placeholder="••••••••"
                className="w-[360px] rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
                onChange={(e: any) => {
                  checks(e.target.value);
                  setFieldValue("password", e.target.value);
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
                  {t("Repeat password")}
                </label>
              </div>
              <Field
                id="cpassword"
                type="password"
                placeholder="••••••••"
                name="cpassword"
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

            <FormButton
              loading={isSubmitting}
              type="submit"
              disabled={!specialCharCheck || !minCharsCheck}
              className={clsx(
                "mt-6 text-14 h-[40px] w-full font-semibold rounded-lg flex justify-center items-center bg-primary text-white",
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

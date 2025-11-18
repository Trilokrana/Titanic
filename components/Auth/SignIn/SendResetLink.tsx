import { PasswordIcon } from "@/components/Icons";
import { CreateAccountSchema } from "@/schema/auth";
import Axios from "@/utils/axios";
import { message } from "antd";
import clsx from "clsx";
import { ErrorMessage, Field, Form, Formik } from "formik";
import {useTranslations} from "next-intl";
import { useRouter } from "next/navigation";
import FormButton from "../../Customized/FormButton";

export default function SendResetLink() {
  const router = useRouter();
  const t = useTranslations("ResetPassword");
  const lang = useTranslations("global");

  const handleSubmit = async (values: any, { resetForm }: any) => {
    let res = await Axios.post("/api/auth/forgot-password", {
      ...values,
      lang,
    });

    if (!!res.data.id) {
      localStorage.setItem("user_email", values.email);
      router.push("/reset-link-sent");
      resetForm();
    } else {
      message.error(`${t(res.data?.message)}`);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center max-w-[360px]">
      <div className="h-[56px] w-[56px] bg-secondary rounded-lg flex items-center justify-center">
        <PasswordIcon className="h-[28px] w-[28px]" />
      </div>

      <div className="mt-8 text-[30px] leading-[38px] font-semibold text-content">
        {t("Reset password")}
      </div>
      <div className="text-center mt-3 mb-8 text-16 leading-5 text-content">
        {t("Reset password description")}
      </div>

      <Formik
        initialValues={{ email: "" }}
        validationSchema={CreateAccountSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, setFieldValue }) => (
          <Form className="w-full">
            <div>
              <div className="mb-2 block">
                <label
                  htmlFor="email"
                  className="text-14 text-gray-700 font-medium"
                >
                  E-Mail
                </label>
              </div>

              <Field
                id="email"
                type="email"
                name="email"
                placeholder="max@mustermann.de"
                className="w-[360px] rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
              />
              <ErrorMessage
                render={(m) => (
                  <div className="text-14 p-1 text-red-500">{t(m)}</div>
                )}
                name="email"
                component="div"
                className="text-14 p-1 text-red-500"
              />
            </div>

            <FormButton
              loading={isSubmitting}
              type="submit"
              className={clsx(
                "mt-6 text-14 h-[40px] w-full font-semibold rounded-lg flex justify-center items-center bg-primary text-white"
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

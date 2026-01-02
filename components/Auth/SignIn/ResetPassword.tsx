import { InvalidIcon, StarsIcon, ValidIcon } from "@/components/Icons"
import { CompleteRegistrationSchema } from "@/schema/auth"
import supabase from "@/utils/supabase"
import { cn } from "@/utils/cn";
import { ErrorMessage, Field, Form, Formik } from "formik"
import { useTranslations } from "next-intl"
import { useState } from "react"
import FormButton from "../../Customized/FormButton"
import { useRouter } from "@/i18n/routing"
import { useMessage } from "@/hooks/useMessage"

export default function ResetPassword() {
  const t = useTranslations("ResetPasswordSent")
  const router = useRouter()
  const [minCharsCheck, setMinCharsCheck] = useState(false)
  const [specialCharCheck, setSpecialCharCheck] = useState(false)
  const message = useMessage()

  const checks = (value: string) => {
    let regularExpression = /[-'/`~!#*$@_%+=.,^&(){}[\]|;:”<>?\\]/g

    setMinCharsCheck(value.length >= 8)
    setSpecialCharCheck(regularExpression.test(value))
  }

  const handleSubmit = async ({ password }: any, { resetForm }: any) => {
    if (minCharsCheck && specialCharCheck) {
      let { error } = await supabase.auth.updateUser({
        password
      })

      if (!!error) {
        message.error(error.message)
        return console.log(error)
      }

      message.success(`${t("PASSWORD_CHANGED")}`)
      router.push("/reset-password-success")
    }
  }

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="bg-secondary flex h-[56px] w-[56px] items-center justify-center rounded-lg">
        <StarsIcon className="h-[28px] w-[28px]" />
      </div>

      <div className="text-content mt-8 text-[30px] leading-[30px] font-semibold">
        {t("Choose new password")}
      </div>
      <div className="text-16 text-content mt-3 mb-8 leading-10">
        Wähle ein sicheres Passwort für deinen Login.
      </div>

      <Formik
        initialValues={{ password: "", cpassword: "" }}
        validationSchema={CompleteRegistrationSchema}
        onSubmit={handleSubmit}>
        {({ isSubmitting, setFieldValue }) => (
          <Form className="w-full">
            <div>
              <div className="mb-2 block">
                <label htmlFor="password" className="text-14 font-medium text-gray-700">
                  {t("Password")}
                </label>
              </div>
              <Field
                id="password"
                type="password"
                name="password"
                placeholder="••••••••"
                className="text-14 w-[360px] h-[40px] rounded-lg border-gray-300 pl-4 shadow-none focus:border-gray-500"
                onChange={(e: any) => {
                  checks(e.target.value)
                  setFieldValue("password", e.target.value)
                }}
              />
              <ErrorMessage
                render={(m) => <div className="text-14 p-1 text-red-500">{t(m)}</div>}
                name="password"
                component="div"
                className="text-14 p-1 text-red-500"
              />
            </div>

            <div className="mt-5">
              <div className="mb-2 block">
                <label htmlFor="cpassword" className="text-14 font-medium text-gray-700">
                  {t("Repeat password")}
                </label>
              </div>
              <Field
                id="cpassword"
                type="password"
                placeholder="••••••••"
                name="cpassword"
                className="text-14 w-[360px] h-[40px] rounded-lg border-gray-300 pl-4 shadow-none focus:border-gray-500"
              />
              <ErrorMessage
                render={(m) => <div className="text-14 p-1 text-red-500">{t(m)}</div>}
                name="cpassword"
                component="div"
                className="text-14 p-1 text-red-500"
              />
            </div>

            <div className="mt-5 flex flex-col gap-3 mb-6">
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
              className={cn(
                "text-14 bg-primary mt-6 flex h-[40px] w-full items-center justify-center rounded-lg font-semibold text-white",
                {
                  "opacity-70": !specialCharCheck || !minCharsCheck
                }
              )}>
              {t("Continue")}
            </FormButton>
          </Form>
        )}
      </Formik>
    </div>
  )
}

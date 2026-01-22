import { InvalidIcon, PasswordIcon, ValidIcon } from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import { CompleteRegistrationSchema } from "@/schema/auth";
import Axios from "@/utils/axios";
import supabase from "@/utils/supabase";
import { cn } from "@/utils/cn";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { useState, useEffect } from "react";
import FormButton from "../../Customized/FormButton";
import { useMessage } from "@/hooks/useMessage";

export default function ChooseMemberPassword() {
  const t = useTranslations("Register");
  const message = useMessage();

  const { user, refreshCustomer } = useShared();
  const router = useRouter();
  const [minCharsCheck, setMinCharsCheck] = useState(false);
  const [specialCharCheck, setSpecialCharCheck] = useState(false);

  // Check if user is a team member
  useEffect(() => {
    if (user?.user_metadata?.isTeamMember && user?.user_metadata?.teamId) {
      // User is a team member, we're on the right page
    } else if (user?.email && !user?.user_metadata?.isTeamMember) {
      // Not a team member, redirect to regular choose-password
      router.push("/choose-password");
    }
  }, [user, router]);

  const checks = (value: string) => {
    let regularExpression = /[-'/`~!#*$@_%+=.,^&(){}[\]|;:"<>?\\]/g;

    setMinCharsCheck(value.length >= 8);
    setSpecialCharCheck(regularExpression.test(value));
  };

  const SaveMemberPassword: any = async ({ password }: any) => {
    if (!!!user?.email) {
      message.error("Session expired!");
      return router.push("/register");
    }

    if (
      !(
        user?.user_metadata?.isTeamMember == true &&
        user?.user_metadata?.teamId !== null
      )
    ) {
      message.error("Invalid team member session!");
      return router.push("/register");
    }

    try {
      // Use team member specific API
      let res = await Axios.post("/api/v2/teams/set-member-password", {
        password,
        teamId: user.user_metadata.teamId,
      });

      if (res.data?.success) {
        // Force a full page reload to refresh customer data in AppWrapper
        // This ensures passwordAdded is correctly detected
        window.location.href = "/accept-invite";
      } else {
        message.error(res.data?.message || "Failed to save password");
        return;
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || "An error occurred");
      return;
    }
  };

  const handleSubmit = async ({ password }: any, { resetForm }: any) => {
    if (minCharsCheck && specialCharCheck) {
      await SaveMemberPassword({ password });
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

            <FormButton
              loading={isSubmitting}
              type="submit"
              disabled={!specialCharCheck || !minCharsCheck}
              className={cn(
                "text-14 !bg-primary mt-8 flex h-[40px] w-full items-center justify-center rounded-lg font-semibold text-white!",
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

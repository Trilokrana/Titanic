"use client";
import { GoogleIcon, UserIcon2 } from "@/components/Icons";
import { SignInSchema } from "@/schema/auth";
import config from "@/utils/config";
import { contains } from "@/utils/functions";
import supabase from "@/utils/supabase";
import {
  EyeInvisibleOutlined,
  EyeTwoTone,
  GlobalOutlined,
} from "@ant-design/icons";
import { Divider, Input, Dropdown, MenuProps } from "antd";
import { cn } from "@/utils/cn";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { Locale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { useParams, useSearchParams } from "next/navigation";
import Button from "../../Customized/Button";
import FormButton from "../../Customized/FormButton";
import { getFirstAccessiblePage } from "@/hooks/admin-sidebar";
import Axios from "@/utils/axios";
import { usePathname, useRouter } from "@/i18n/routing";
import { useEffect } from "react";
import { useMessage } from "@/hooks/useMessage";

export default function SignIn() {
  const t = useTranslations("SignIn");
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect");
  const message = useMessage();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const cookieNames = [
        "access_token",
        "refresh_token",
        "ACCESS_TOKEN",
        "REFRESH_TOKEN",
      ];
      cookieNames.forEach((name) => {
        document.cookie = `${name}=; Max-Age=0; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
        document.cookie = `${name}=; Max-Age=0; path=/; domain=${window.location.hostname}; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
      });
    }
  }, []);

  const handleGoogleSignUp = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: config.host + "/choose-password",
      },
    });
  };

  const handleSubmit = async (values: any, { resetForm }: any) => {
    if (
      config.host?.startsWith("http://dev.linkbroker.de") &&
      (values.email !== "support@linkbroker.de" ||
        !contains(values?.email, "linkbroker"))
    ) {
      return message.error("Invalid credentials");
    }

    try {
      const response = await Axios.post("/api/auth/login", values);

      if (!response.data?.success || !response.data?.data) {
        return message.error(response.data?.message ?? "Invalid credentials");
      }

      const session = response.data.data;

      if (session?.access_token && session?.refresh_token) {
        const { error } = await supabase.auth.setSession({
          access_token: session.access_token,
          refresh_token: session.refresh_token,
        });
        if (error) {
          console.error("Failed to sync Supabase session", error);
        }
      }
      const { user } = response.data.data;

      if (user?.user_metadata?.internal_account === true) {
        // Audit log
        await Axios.post("/api/admin/audits/log/login").catch((err: any) =>
          console.log(err)
        );

        let intUserResp = await Axios.post("/api/admin/internal-user/get");
        if (intUserResp.data?.ID) {
          let aal = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
          if (
            aal.data?.nextLevel == "aal2" &&
            aal?.data?.currentLevel == "aal1"
          ) {
            const { data } = await Axios.get("/api/mfa/check");
            const trusted = data?.trusted;
            if (trusted) {
              if (intUserResp.data?.ACTIVE_MODE === "INTERNAL") {
                let _page = intUserResp.data?.PERMISSIONS
                  ? getFirstAccessiblePage(intUserResp.data.PERMISSIONS)
                  : "/admin/dashboard";
                return router.push(_page);
              }
              router.push("/dashboard");
              return;
            }
          }
        }

        return router.push("/two-factor-auth");
      }

      if (redirectUrl) {
        router.push(redirectUrl);
        return;
      }

      router.push("/dashboard");
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        error?.message ||
        "Invalid email or password";
      message.error(errorMessage);
      console.log(error);
    }
  };

  const inputClasses =
    "w-full rounded-lg text-14 bg-[#F0F4F8] border border-transparent hover:border-primary focus:bg-white focus:border-primary transition-all placeholder-gray-400";

  return (
    <div className="relative flex w-full max-w-[400px] flex-col items-center justify-center px-4">
      <div className="bg-secondary mb-6 flex h-[56px] w-[56px] items-center justify-center rounded-lg">
        <UserIcon2 className="h-[28px] w-[28px]" />
      </div>

      <div className="text-content text-center text-[30px] leading-[38px] font-semibold">
        {t("Login")}
      </div>
      <div className="text-16 text-content mb-3 text-center leading-15 text-gray-500">
        {t("Nice to see you again!")}
      </div>

      <Formik
        initialValues={{ email: "", password: "" }}
        validationSchema={SignInSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form className="w-full">
            <div className="flex flex-col gap-5">
              {/* EMAIL */}
              <div>
                <label
                  htmlFor="email"
                  className="text-14 mb-2 block font-medium text-gray-700"
                >
                  {t("E-Mail Address")}
                </label>

                <Field name="email">
                  {({ field }: any) => (
                    <Input
                      {...field}
                      id="email"
                      size="large"
                      autoComplete="email"
                      placeholder="max@mustermann.de"
                      className={inputClasses}
                    />
                  )}
                </Field>
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{t(m)}</div>
                  )}
                  name="email"
                  component="div"
                />
              </div>

              {/* PASSWORD */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-14 font-medium text-gray-700"
                  >
                    {t("Password")}
                  </label>
                  <Link
                    href="/send-reset-link"
                    className="text-14 text-primary font-medium whitespace-nowrap hover:underline"
                  >
                    {t("Forgot Password?")}
                  </Link>
                </div>

                <Field name="password">
                  {({ field }: any) => (
                    <Input.Password
                      {...field}
                      id="password"
                      size="large"
                      autoComplete="current-password"
                      placeholder="••••••••"
                      iconRender={(visible) =>
                        visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                      }
                      className={cn(inputClasses, "mb-4")}
                      style={{ backgroundColor: "#F0F4F8" }}
                    />
                  )}
                </Field>

                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 mb-2 p-1 text-red-500">{t(m)}</div>
                  )}
                  name="password"
                  component="div"
                />
              </div>
            </div>

            <FormButton
              loading={isSubmitting}
              type="submit"
              className="text-14 bg-primary mt-8 flex h-[40px] w-full items-center justify-center rounded-lg font-semibold !text-white shadow-md shadow-blue-500/20 transition-opacity hover:opacity-90"
            >
              Login
            </FormButton>

            <Divider className="text-14 my-8 text-gray-400">OR</Divider>

            <Button
              icon={<GoogleIcon />}
              block
              className="flex !h-[40px] items-center justify-center"
              onClick={handleGoogleSignUp}
            >
              Sign In with Google
            </Button>

            <div className="text-14 mt-8 text-center text-gray-600">
              {t("Don't have an account yet?")}{" "}
              <Link
                href="/register"
                className="text-primary font-semibold hover:underline"
              >
                {t("Register now!")}
              </Link>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
}

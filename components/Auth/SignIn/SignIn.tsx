"use client";
import { GoogleIcon, UserIcon2 } from "@/components/Icons";
import { SignInSchema } from "@/schema/auth";
import config from "@/utils/config";
import { contains } from "@/utils/functions";
import supabase from "@/utils/supabase";
import { EyeInvisibleOutlined, EyeTwoTone, GlobalOutlined } from "@ant-design/icons";
import { Divider, Input, message, Dropdown, MenuProps } from "antd";
import clsx from "clsx";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Button from "../../Customized/Button";
import FormButton from "../../Customized/FormButton";
import { getFirstAccessiblePage } from "@/hooks/admin-sidebar";
import axios from "axios";

// Language Menu UI Items
const items: MenuProps["items"] = [
  { key: "1", label: "English" },
  { key: "2", label: "Deutsch" },
];

export default function SignIn() {
  const t = useTranslations("SignIn");
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect");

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

    let { data, error } = await supabase.auth.signInWithPassword(values);

    if (!!error) {
      message.error(error.message);
      return console.log(error);
    }

    if (data.user?.user_metadata?.internal_account == true) {
      // Audit log
      await axios
        .post("/api/admin/audits/log/login")
        .catch((err: any) => console.log(err));

      let intUserResp = await axios.post("/api/admin/internal-user/get");
      if (intUserResp.data?.ID) {
        let aal = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        if (
          aal.data?.nextLevel == "aal2" &&
          aal?.data?.currentLevel == "aal1"
        ) {
          const { data } = await axios.get("/api/mfa/check");
          const trusted = data?.trusted;
          if (trusted) {
            let _page = intUserResp.data?.PERMISSIONS
              ? getFirstAccessiblePage(intUserResp.data.PERMISSIONS)
              : "/admin/dashboard";
            return router.push(_page);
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
  };


  const inputClasses =
    "w-full rounded-lg text-14 bg-[#F0F4F8] border border-transparent hover:border-primary focus:bg-white focus:border-primary transition-all placeholder-gray-400";

  return (
    <div className="relative flex flex-col items-center justify-center w-full max-w-[400px] px-4">
      
      <div className="fixed top-[70px] right-4 md:top-[115px] md:right-10 z-50">
        <Dropdown menu={{ items }} placement="bottomRight" arrow>
          <div className="cursor-pointer bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-primary transition-colors">
            Deutsch <GlobalOutlined />
          </div>
        </Dropdown>
      </div>

      <div className="h-[56px] w-[56px] bg-secondary rounded-lg flex items-center justify-center mb-6">
        <UserIcon2 className="h-[28px] w-[28px]" />
      </div>

      <div className="text-[30px] leading-[38px] font-semibold text-content text-center">
        {t("Login")}
      </div>
      <div className=" mb-3 text-16 leading-15 text-content text-center text-gray-500">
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
                  className="block mb-2 text-14 text-gray-700 font-medium"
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
                <div className=" mb-2 flex justify-between items-center">
                  <label
                    htmlFor="password"
                    className="text-14 text-gray-700 font-medium"
                  >
                    {t("Password")}
                  </label>
                  <Link
                    href="/send-reset-link"
                    className="text-14  text-primary font-medium hover:underline whitespace-nowrap "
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
                       className={clsx(inputClasses, "mb-4")}
                      style={{ backgroundColor: '#F0F4F8' }} 
                    />
                  )}
                </Field>

                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500 mb-2 ">{t(m)}</div>
                  )}
                  name="password"
                  component="div"
                />
              </div>
            </div>

            <FormButton
              loading={isSubmitting}
              type="submit"
              className={clsx(
                "mt-8 text-14 h-[40px] w-full font-semibold rounded-lg flex justify-center items-center bg-primary text-white hover:opacity-90 transition-opacity shadow-md shadow-blue-500/20"
              )}
            >
              <span className="text-white">Login</span>
            </FormButton>

            <Divider className="my-8 text-gray-400 text-14">OR</Divider>

            <Button
              icon={<GoogleIcon />}
              block
              className="!h-[40px] flex items-center justify-center" 
              onClick={handleGoogleSignUp}
            >
             Sign In with Google
            </Button>

            <div className="text-14  mt-8 text-center text-gray-600">
              {t("Don't have an account yet?")}{" "}
              <Link href="/register" className="text-primary font-semibold hover:underline">
                {t("Register now!")}
              </Link>
                  <div className="mt-6">Imprint | Privacy | T&C</div>
            </div>
    
          </Form>
        )}
      </Formik>
    </div>
  );
}
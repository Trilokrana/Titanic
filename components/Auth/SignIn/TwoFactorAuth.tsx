"use client";
import InputSelect from "@/components/Customized/InputSelect";
import { UserIcon2 } from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import { TwoFactorAuthSchema } from "@/schema/auth";
import supabase from "@/utils/supabase";
import { Checkbox, Input, Modal, QRCode, Select, Tooltip } from "antd";
import { useMessage } from "@/hooks/useMessage";
import { cn } from "@/utils/cn";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import FormButton from "../../Customized/FormButton";
import { useEffect, useState } from "react";
import Button from "@/components/Customized/Button";
import moment from "moment";
import { getFirstAccessiblePage } from "@/hooks/admin-sidebar";
import Axios from "@/utils/axios";
import {
  ExclamationCircleIcon,
  InformationCircleIcon,
} from "@heroicons/react/24/outline";

export default function TwoFactorAuth() {
  const t = useTranslations("TwoFactorAuth");
  const router = useRouter();
  const { user, internalUser, setInternalUser } = useShared();
  const message = useMessage();

  const [qrCode, setQrCode] = useState("");
  const [qrLoading, setQrLoading] = useState(false);
  const [qrDone, setQrDone] = useState(false);

  const handleDone = async () => {
    setQrDone(true);
  };

  const handleGenerateQrCode = async () => {
    let resp = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: moment().format(),
    });

    if (resp.data?.totp.uri) {
      setQrCode(resp.data?.totp.uri);
      setQrLoading(false);
    }
  };

  const handleQrGenerateClick = () => setQrLoading(true);

  const handleSubmit = async (
    { otp, rememberDevice }: any,
    { resetForm }: any,
  ) => {
    let factors = await supabase.auth.mfa.listFactors();

    if (!factors.data?.all.length)
      return message.error("No MFA factors added yet!");

    let factorId = factors.data?.all?.[0].id;

    let { data, error } = await supabase.auth.mfa.challengeAndVerify({
      code: otp,
      factorId: factorId,
    });

    if (!!error) {
      message.error(error.message);
      return console.log(error);
    }

    if (!!data?.user?.id && rememberDevice) {
      await Axios.post("/api/mfa/trust", {
        userId: data?.user?.id,
      });
    }

    let resp = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (resp.data?.currentLevel == "aal2" || resp.data?.nextLevel == "aal2") {
      setInternalUser({
        ...internalUser,
        MFA_ENROLLED: true,
      });
    } else {
      message.error("MFA didn't got enabled yet!");
      return;
    }

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const redirect = params.get("redirect");
      if (redirect) {
        return router.push(redirect);
      }
    }

    const _page = getFirstAccessiblePage(internalUser?.PERMISSIONS as any[]);
    return router.push(_page);
  };

  const verifyTrustedMfa = async () => {
    let aal = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal.data?.nextLevel == "aal2" && aal?.data?.currentLevel == "aal1") {
      const { data } = await Axios.get("/api/mfa/check");
      const trusted = data?.trusted;
      if (trusted) {
        let _page = internalUser?.PERMISSIONS
          ? getFirstAccessiblePage(internalUser.PERMISSIONS)
          : "/admin/dashboard";
        router.push(_page);
      }
    }
  };

  useEffect(() => {
    if (qrLoading) {
      handleGenerateQrCode();
    }
  }, [qrLoading]);

  useEffect(() => {
    setQrDone(internalUser.MFA_ENROLLED ?? false);
  }, [internalUser.MFA_ENROLLED]);

  useEffect(() => {
    // if (user?.isAdmin || user?.isSuperAdmin) {
    //   router.push("/admin/customers");
    // } else if (user?.user_metadata?.internal_account != true) {
    //   router.push("/dashboard");
    // } else if (user?.user_metadata?.internal_account == true) {
    //   verifyTrustedMfa();
    // }
  }, [user]);
  console.log({ user });

  if (!qrDone) {
    return (
      <div className="flex max-w-[360px] flex-col items-center justify-center">
        <div className="bg-secondary flex h-[56px] w-[56px] items-center justify-center rounded-lg">
          <UserIcon2 className="h-[28px] w-[28px]" />
        </div>

        <div className="mt-8 text-center text-[30px] leading-[38px] font-semibold">
          {t("Setup 2FA")}
        </div>
        <div className="text-16 mt-3 mb-8 text-center leading-24">
          {t("Scan the below QR code from your Authenticator App")}
        </div>

        <QRCode
          status={qrLoading ? "loading" : undefined}
          value={qrCode || "loading"}
        />
        {qrCode?.length ? (
          <div className="mt-3 flex items-center gap-[8px]">
            <Button
              loading={qrLoading}
              onClick={handleQrGenerateClick}
              className="flex-1"
            >
              Re-Generate
            </Button>
            <Button onClick={handleDone} type="primary" className="">
              Done
            </Button>
          </div>
        ) : (
          <Button
            loading={qrLoading}
            onClick={handleQrGenerateClick}
            className="mt-3"
          >
            Generate QR Code
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="flex max-w-[360px] flex-col items-center justify-center">
      <div className="bg-secondary flex h-[56px] w-[56px] items-center justify-center rounded-lg">
        <UserIcon2 className="h-[28px] w-[28px]" />
      </div>

      <div className="text-gray-700 mt-8 text-center text-[30px] leading-[38px] font-semibold">
        {t("Two Factor Authentication")}
      </div>
      <div className="text-16 text-gray-700 mt-3 mb-8 text-center leading-24">
        {t("Enter the TOTP from your Authenticator App")}
      </div>

      <Formik
        initialValues={{ otp: "", rememberDevice: true }}
        validationSchema={TwoFactorAuthSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, setFieldValue }) => (
          <Form className="w-full">
            <div>
              <div className="mb-2 block">
                <label
                  htmlFor="email"
                  className="text-14 font-medium text-gray-700"
                >
                  {t("TOTP")}
                </label>
              </div>

              <Input.OTP
                autoFocus
                size="large"
                className="w-full"
                style={{ width: "100%" }}
                formatter={(val) => (Number.isInteger(+val) ? val : "")}
                onChange={(val) => setFieldValue("otp", val)}
              />
              <ErrorMessage
                render={(m) => (
                  <div className="text-14 p-1 text-red-500">{t(m)}</div>
                )}
                name="otp"
                component="div"
                className="text-14 p-1 text-red-500"
              />
            </div>

            <div className="mt-6 flex items-center">
              <Field name="rememberDevice">
                {({ field }: any) => (
                  <Checkbox
                    {...field}
                    checked={field.value}
                    onChange={(e) =>
                      setFieldValue("rememberDevice", e.target.checked)
                    }
                  >
                    {t("Trust this device for 7 days")}
                  </Checkbox>
                )}
              </Field>

              <Tooltip
                title={t("If you manually log out, this trust will be removed")}
                placement="right"
              >
                <InformationCircleIcon className="h-[16px] w-[16px]" />
              </Tooltip>
            </div>

            <FormButton
              loading={isSubmitting}
              type="submit"
              className={cn(
                "!text-14 mt-3 flex h-[40px] w-full items-center justify-center rounded-lg bg-[#0C111D] font-semibold !text-white",
              )}
            >
              Verify
            </FormButton>
          </Form>
        )}
      </Formik>
    </div>
  );
}

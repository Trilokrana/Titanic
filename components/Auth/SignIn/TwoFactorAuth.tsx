import InputSelect from "@/components/Customized/InputSelect";
import { UserIcon2 } from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import { TwoFactorAuthSchema } from "@/schema/auth";
import supabase from "@/utils/supabase";
import { Checkbox, Input, message, Modal, QRCode, Select, Tooltip } from "antd";
import clsx from "clsx";
import { ErrorMessage, Field, Form, Formik } from "formik";
import {useTranslations} from "next-intl";
import { useRouter } from "next/router";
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
  const { t } = useTranslation("global");
  const router = useRouter();
  Axios;
  const { user, internalUser, setInternalUser } = useShared();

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
    { resetForm }: any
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

    if (router?.query?.redirect?.length) {
      return router.push(router?.query?.redirect as string);
    }

    let _page = getFirstAccessiblePage(internalUser?.PERMISSIONS as any[]);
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
    if (user?.isAdmin || user?.isSuperAdmin) {
      router.push("/admin/customers");
    } else if (user?.user_metadata?.internal_account != true) {
      router.push("/dashboard");
    } else if (user?.user_metadata?.internal_account == true) {
      verifyTrustedMfa();
    }
  }, [user]);

  if (!qrDone) {
    return (
      <div className="flex flex-col items-center justify-center max-w-[360px]">
        <div className="h-[56px] w-[56px] bg-secondary rounded-lg flex items-center justify-center">
          <UserIcon2 className="h-[28px] w-[28px]" />
        </div>

        <div className="mt-8 text-[30px] leading-[38px] font-semibold text-content text-center">
          {t("Setup 2FA")}
        </div>
        <div className="mt-3 mb-8 text-16 leading-24 text-content text-center">
          {t("Scan the below QR code from your Authenticator App")}
        </div>

        <QRCode status={qrLoading ? "loading" : undefined} value={qrCode} />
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
    <div className="flex flex-col items-center justify-center max-w-[360px]">
      <div className="h-[56px] w-[56px] bg-secondary rounded-lg flex items-center justify-center">
        <UserIcon2 className="h-[28px] w-[28px]" />
      </div>

      <div className="mt-8 text-[30px] leading-[38px] font-semibold text-content text-center">
        {t("Two Factor Authentication")}
      </div>
      <div className="mt-3 mb-8 text-16 leading-24 text-content text-center">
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
                  className="text-14 text-gray-700 font-medium"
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
                title={t(
                  "If you manually log out, this trust will be removed."
                )}
                placement="right"
              >
                <InformationCircleIcon className="h-[16px] w-[16px]" />
              </Tooltip>
            </div>

            <FormButton
              loading={isSubmitting}
              type="submit"
              className={clsx(
                "mt-3 text-14 h-[40px] w-full font-semibold rounded-lg flex justify-center items-center bg-[#0C111D] text-white"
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

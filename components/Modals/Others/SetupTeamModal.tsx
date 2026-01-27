"use client";

import Modal from "@/components/Customized/Modal";
import Input from "@/components/Customized/Input";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { setupTeamSchema } from "@/schema/team";
import Axios from "@/utils/axios";
import { useMessage } from "@/hooks/useMessage";
import { ModalProps } from "antd";

interface SetupTeamModalProps extends ModalProps {
  onSuccess: () => void;
}

export default function SetupTeamModal({
  onSuccess,
  ...props
}: SetupTeamModalProps) {
  const t = useTranslations("Team");
  const message = useMessage();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: { teamName: string }) => {
    try {
      setLoading(true);
      await Axios.post("/api/v2/teams/setup", {
        teamName: values.teamName,
      });
      message.success(t("setupSuccess"));
      onSuccess();
      // @ts-ignore
      props.onCancel?.();
    } catch (error: any) {
      message.error(
        error.response?.data?.message || error.message || t("setupError")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Formik
      initialValues={{ teamName: "" }}
      validationSchema={setupTeamSchema}
      onSubmit={handleSubmit}
      enableReinitialize
    >
      {({ isValid, dirty, resetForm }) => (
        <Modal
          {...props}
          title={t("setupModalTitle")}
          width={500}
          maskClosable={false}
          okText={t("setupButton")}
          cancelText={t("cancel")}
          okButtonProps={{
            loading,
            disabled: !isValid || !dirty || loading,
          }}
          onOk={() => {
            const form: any = document.getElementById("setup-team-form");
            if (form) {
              form.dispatchEvent(
                new Event("submit", { bubbles: true, cancelable: true })
              );
            }
          }}
          onCancel={(e) => {
            resetForm();
            // @ts-ignore
            props.onCancel?.(e);
          }}
        >
          <Form id="setup-team-form">
            <div className="space-y-4">
              <div>
                <label className="block text-14 font-medium text-content mb-2">
                  {t("teamNameLabel")}
                </label>
                <Field
                  as={Input}
                  name="teamName"
                  placeholder={t("teamNamePlaceholder")}
                  maxLength={30}
                />
                <ErrorMessage
                  name="teamName"
                  component="div"
                  className="text-12 text-red-500 mt-1"
                />
              </div>
            </div>
          </Form>
        </Modal>
      )}
    </Formik>
  );
}

"use client";
import Button from "@/components/Customized/Button";
import Input from "@/components/Customized/Input";
import Modal from "@/components/Customized/Modal";
import { FeaturedIcon2 } from "@/components/Icons";
import Show from "@/components/Others/Show";
import { FeatureRequestSchema } from "@/schema/others";
import Axios from "@/utils/axios";

import { ModalProps } from "antd";
import { useMessage } from "@/hooks/useMessage";
import { useFormik } from "formik";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import styled from "styled-components";

const { TextArea } = Input;

const StyledModal = styled(Modal)`
  .ant-modal-header {
    margin-bottom: 0;
    padding: 36px 48px 12px 48px;
  }

  .ant-modal-body {
    padding: 14px 0px 36px 0px;
  }
`;

const FeatureRequestModal = (props: ModalProps) => {
  const t = useTranslations("Dashboard");
  const [displayWarning, setDisplayWarning] = useState(false);
  const message = useMessage();

  const formik = useFormik({
    initialValues: {
      FEATURE: "",
      REASON: "",
      EXAMPLE: "",
    },
    validationSchema: FeatureRequestSchema,
    onSubmit: async (values, { resetForm }) => {
      console.log(values);
      try {
        await Axios.post("/api/others/feature-request", values);
        message.success(t("Thank you for the feedback!"));
        resetForm();
      } catch (error: any) {
        message.error(error.response?.data?.message || error.message);
      } finally {
        // @ts-ignore
        props.onCancel();
      }
    },
  });

  return (
    <StyledModal
      styles={{
        mask: {
          backdropFilter: "blur(10px)",
        },
      }}
      {...props}
      title={
        <span className="text-[36px] text-[#2B456B]">
          {t("Feature Request")}
        </span>
      }
      footer={null}
      centered
      onCancel={() => {
        if (!displayWarning) {
          setDisplayWarning(true);
        } else {
          // @ts-ignore
          props.onCancel();
          setDisplayWarning(false);
        }
      }}
      maskClosable={!displayWarning}
      className="!w-[576px]"
    >
      <Show IF={!displayWarning}>
        <div className="text-[#2B456B]">
          <div className="flex flex-col gap-[20px] border-b px-[48px] pb-[22px] leading-20">
            <div className="font-bold">
              {t("What features would you like to see?")}
            </div>
            <div>
              {t(
                "We're always improving our platform and want to tailor it to your needs",
              )}
            </div>
            <div>{t("featureRequestIntro")}</div>
          </div>

          <form onSubmit={formik.handleSubmit}>
            <div className="flex flex-col px-[48px] pt-[24px]">
              <div className="space-y-[24px] pb-[24px]">
                <div className="flex flex-col gap-[6px]">
                  <label className="text-[14px] font-bold">
                    {t("What feature would you like to request?")}*
                  </label>
                  <TextArea
                    rows={3}
                    size="large"
                    name="FEATURE"
                    placeholder={t("Description of the feature")}
                    className="text-14"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.FEATURE}
                  />
                  {formik.touched.FEATURE && formik.errors.FEATURE ? (
                    <div className="text-xs text-red-600">
                      {t(formik.errors.FEATURE)}
                    </div>
                  ) : null}
                </div>
                <div className="flex flex-col gap-[6px]">
                  <label className="text-[14px] font-bold">
                    {t("Why is this feature helpful?")}
                  </label>
                  <Input
                    name="REASON"
                    placeholder={t("Your Feedback")}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.REASON}
                    className="text-14"
                  />
                  {formik.touched.REASON && formik.errors.REASON ? (
                    <div className="text-xs text-red-600">
                      {t(formik.errors.REASON)}
                    </div>
                  ) : null}
                </div>
                <div className="flex flex-col gap-[6px]">
                  <label className="text-[14px] font-bold">
                    {t(
                      "Does this feature already exist? If yes, where did you see it?",
                    )}
                  </label>
                  <Input
                    name="EXAMPLE"
                    placeholder={t("Provide a link/inspiration")}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.EXAMPLE}
                    className="text-14"
                  />
                  {formik.touched.EXAMPLE && formik.errors.EXAMPLE ? (
                    <div className="text-xs text-red-600">
                      {t(formik.errors.EXAMPLE)}
                    </div>
                  ) : null}
                </div>
              </div>
              <Button
                type="primary"
                size="large"
                htmlType="submit"
                loading={formik.isSubmitting}
              >
                {t("Submit")}
              </Button>
            </div>
          </form>
        </div>
      </Show>

      <Show IF={displayWarning}>
        <div className="px-[48px] text-[20px] leading-[30px] text-[#2B456B]">
          <div className="mt-[24px] flex justify-center">
            <FeaturedIcon2 />
          </div>
          <div className="mt-[32px]">
            <div className="font-bold">
              {t("Are you sure you want to close this window?")}
            </div>
            <div>{t("Any entries might be lost")}</div>
          </div>

          <div className="mt-[32px] flex gap-[32px]">
            <Button
              type="primary"
              size="large"
              className="w-full"
              onClick={() => setDisplayWarning(false)}
            >
              {t("Cancel")}
            </Button>
            <Button
              type="primary"
              size="large"
              $color="#D0D5DD"
              className="w-full font-semibold !text-[#1A2742]"
              onClick={() => {
                // @ts-ignore
                props.onCancel();
                setDisplayWarning(false);
              }}
            >
              {t("Close")}
            </Button>
          </div>
        </div>
      </Show>
    </StyledModal>
  );
};

export default FeatureRequestModal;

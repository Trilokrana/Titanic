"use client";

import Button from "@/components/Customized/Button";
import Modal from "@/components/Customized/Modal";
import { FeaturedIcon2 } from "@/components/Icons";
import Show from "@/components/Others/Show";
import { useShared } from "@/context/SharedContext";
import { AddFeedbackSchema } from "@/schema/others";
import Axios from "@/utils/axios";
import { ModalProps, Input, Radio, Popconfirm } from "antd";
import { setWeek } from "date-fns";
import { useFormik } from "formik";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import styled from "styled-components";
import { useMessage } from "@/hooks/useMessage";

const { TextArea } = Input;

const StyledModal = styled(Modal)`
  .ant-modal-mask {
    backdrop-filter: blur(10px) !important;
    background-color: rgba(0, 0, 0, 0.3) !important;
  }

  .ant-modal-header {
    margin-bottom: 0;
    padding: 36px 48px 12px 48px;
  }

  .ant-modal-body {
    padding: 0px 0px 36px 0px;
  }
`;

const StyledRadioGroup = styled(Radio.Group)`
  display: flex;
  gap: 12px;
  label {
    margin-right: 0px !important;
  }
`;

const StyledRadio = styled(Radio)`
  display: flex;
  flex-direction: column;
  align-items: end;
  height: 44px;

  .ant-radio + span {
    order: -1;
    margin-bottom: 4px;
    color: #667085;
  }
`;

const feedbackQuestions = [
  "How was your experience navigating our platform?",
  "Are there any features you feel are missing or would like to have?",
  "Have you encountered any issues or bugs on our platform?",
  "What did you dislike?",
  "What did you particularly like?",
];

const AppFeedbackModal = (props: ModalProps) => {
  const t = useTranslations("Dashboard");
  const { setFeatureRequestModelOpen, setAppFeedbackModelOpen } = useShared();
  const [displayWarning, setDisplayWarning] = useState(false);
  const message = useMessage();

  const handleRequestFeatureClick = () => {
    setAppFeedbackModelOpen(false);
    setFeatureRequestModelOpen(true);
  };

  const formik = useFormik({
    initialValues: {
      RATING: "",
      FEEDBACK: "",
    },
    validationSchema: AddFeedbackSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        await Axios.post("/api/others/add-feedback", values);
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
      //   onOk={handleOk}
      title={
        <span className="text-[36px] text-[#2B456B]">
          {t("Linkbroker App Feedback")}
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
          <div className="flex flex-col gap-[20px] border-b px-[48px] pt-[12px] pb-[20px]">
            <div className="text-[14px] font-bold text-[#3E4FEA]">
              <button
                onClick={handleRequestFeatureClick}
                className="cursor-pointer"
              >
                {t("Click here to request a feature")}
              </button>
            </div>

            <div className="space-y-[20px] leading-20">
              <div className="font-bold">
                {t(
                  "At Linkbroker, we are always striving to improve our marketplace to better meet your needs"
                )}
              </div>
              <div>{t("feedbackIntro")}</div>
              <div>{t("Thank you for your support!")}</div>
            </div>
          </div>

          <form onSubmit={formik.handleSubmit}>
            <div className="flex flex-col gap-[24px] px-[48px] pt-[20px]">
              <div className="space-y-[8px]">
                <div className="text-[14px] font-bold">
                  {t(
                    "Would you recommend Linkbroker to your clients/acquaintances?"
                  )}
                  *
                </div>
                <div className="flex justify-between gap-[18px] text-[#667085]">
                  <div className="flex min-w-fit items-end">
                    <span>{t("No!")} ❌</span>
                  </div>
                  <div className="">
                    <StyledRadioGroup
                      id="RATING"
                      name="RATING"
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      value={formik.values.RATING}
                    >
                      {Array.from({ length: 10 }).map((_, index) => (
                        <StyledRadio key={index} value={index + 1}>
                          {index + 1}
                        </StyledRadio>
                      ))}
                    </StyledRadioGroup>
                  </div>
                  <div className="flex min-w-fit items-end">
                    <span>{t("Yes!")} ✅</span>
                  </div>
                </div>
                {formik.touched.RATING && formik.errors.RATING ? (
                  <div className="text-xs text-red-600">
                    {t(formik.errors.RATING)}
                  </div>
                ) : null}
              </div>
              <div className="space-y-[6px]">
                <div className="font-bold">{t("Your Feedback")}</div>
                <div>
                  <p>
                    {t(
                      "Here are some questions to help you structure your thoughts:"
                    )}
                  </p>
                  <ol>
                    {feedbackQuestions.map((item, i) => (
                      <li key={i}>
                        {i + 1}. {t(item)}
                      </li>
                    ))}
                  </ol>
                </div>
                <TextArea
                  rows={3}
                  size="large"
                  name="FEEDBACK"
                  placeholder={t("Your Feedback")}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.FEEDBACK}
                  className="text-14"
                />
                {formik.touched.FEEDBACK && formik.errors.FEEDBACK ? (
                  <div className="text-xs text-red-600">
                    {t(formik.errors.FEEDBACK)}
                  </div>
                ) : null}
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

export default AppFeedbackModal;

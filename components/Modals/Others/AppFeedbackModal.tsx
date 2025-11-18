import Button from "@/components/Customized/Button";
import Modal from "@/components/Customized/Modal";
import { FeaturedIcon2 } from "@/components/Icons";
import Show from "@/components/Others/Show";
import { useShared } from "@/context/SharedContext";
import { AddFeedbackSchema } from "@/schema/others";
import Axios from "@/utils/axios";
import { ModalProps, Input, Radio, message, Popconfirm } from "antd";
import { setWeek } from "date-fns";
import { useFormik } from "formik";
import useTranslation from "next-translate/useTranslation";
import React, { useState } from "react";
import styled from "styled-components";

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
  const { t } = useTranslation("global");
  const { setFeatureRequestModelOpen, setAppFeedbackModelOpen } = useShared();
  const [displayWarning, setDisplayWarning] = useState(false);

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
        <div className="text-[#2B456B] ">
          <div className="flex flex-col gap-[20px] border-b pt-[12px] pb-[20px] px-[48px]">
            <div className="text-[#3E4FEA] font-bold text-[14px]">
              <button onClick={handleRequestFeatureClick}>
                {t("Click here to request a feature")}
              </button>
            </div>

            <div className="space-y-[20px] leading-20">
              <div className="font-bold">
                {t(
                  "At Linkbroker, we are always striving to improve our marketplace to better meet your needs."
                )}
              </div>
              <div>
                {t(
                  "Please take a few minutes to share your feedback. Your responses help us optimise our platform according to your preferences."
                )}
              </div>
              <div>{t("Thank you for your support!")}</div>
            </div>
          </div>

          <form onSubmit={formik.handleSubmit}>
            <div className="flex flex-col gap-[24px] pt-[20px] px-[48px]">
              <div className="space-y-[8px]">
                <div className="font-bold text-[14px]">
                  {t(
                    "Would you recommend Linkbroker to your clients/acquaintances?"
                  )}
                  *
                </div>
                <div className="flex gap-[18px] justify-between text-[#667085]">
                  <div className=" min-w-fit flex items-end">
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
                  <div className=" min-w-fit flex items-end">
                    <span>{t("Yes!")} ✅</span>
                  </div>
                </div>
                {formik.touched.RATING && formik.errors.RATING ? (
                  <div className="text-red-600 text-xs">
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
                      <li>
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
                  <div className="text-red-600 text-xs">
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
        <div className="leading-[30px] text-[20px] text-[#2B456B] px-[48px]">
          <div className="flex justify-center mt-[24px]">
            <FeaturedIcon2 />
          </div>
          <div className="mt-[32px]">
            <div className="font-bold">
              {t("Are you sure you want to close this window?")}
            </div>
            <div>{t("Any entires might be lost.")}</div>
          </div>

          <div className="flex gap-[32px] mt-[32px]">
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
              className="w-full !text-[#1A2742] font-semibold"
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

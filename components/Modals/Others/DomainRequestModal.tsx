"use client";

import Button from "@/components/Customized/Button";
import Input from "@/components/Customized/Input";
import Modal from "@/components/Customized/Modal";
import { FeaturedIcon2 } from "@/components/Icons";
import Show from "@/components/Others/Show";
import { DomainRequestSchema } from "@/schema/others";
import Axios from "@/utils/axios";
import { ModalProps, Radio, Space } from "antd";
import { useMessage } from "@/hooks/useMessage";
import { useFormik } from "formik";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import styled from "styled-components";

const StyledModal = styled(Modal)`
  .ant-modal-header {
    margin-bottom: 0;
    padding: 36px 48px 12px 48px;
  }

  .ant-modal-body {
    padding: 12px 0px 36px 0px;
  }
`;

const DomainRequestModal = (props: ModalProps) => {
  const t = useTranslations("Dashboard");
  const [displayWarning, setDisplayWarning] = useState(false);
  const message = useMessage();

  const formik = useFormik({
    initialValues: {
      URL: "",
      NOTIFY: "",
    },
    validationSchema: DomainRequestSchema,
    onSubmit: async (values, { resetForm }) => {
      console.log(values);
      try {
        await Axios.post("/api/others/domain-request", values);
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
          {t("Request a Domain")}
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
          <div className="flex flex-col gap-[20px] border-b px-[48px] pb-[20px]">
            <div className="font-bold">
              {t(
                "We want to ensure you find the perfect domains for your backlink strategy",
              )}
            </div>
            <div>
              {t(
                "Is there a domain missing from our selection? Send us your request, and we'll do our best to acquire it for you",
              )}
            </div>
            <div>{t("domainRequestIntro")}</div>
          </div>

          <form onSubmit={formik.handleSubmit}>
            <div className="flex flex-col gap-[24px] px-[48px] pt-[20px]">
              <div className="space-y-[24px]">
                <div className="flex flex-col gap-[6px]">
                  <label className="text-[14px] font-bold">
                    {t("Domain URL*")}
                  </label>
                  <Input
                    id="URL"
                    name="URL"
                    placeholder="Link"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.URL}
                    className="text-14"
                  />
                  {formik.touched.URL && formik.errors.URL ? (
                    <div className="text-xs text-red-600">
                      {t(formik.errors.URL)}
                    </div>
                  ) : null}
                </div>

                <div className="flex flex-col gap-[6px]">
                  <label className="text-[14px] font-bold">
                    {t("Please notify me once available")}*
                  </label>
                  <Radio.Group
                    onChange={(e) =>
                      formik.setFieldValue("NOTIFY", e.target.value)
                    }
                    value={formik.values.NOTIFY}
                  >
                    <Space direction="vertical">
                      <Radio value={true}>{t("Yes")}</Radio>
                      <Radio value={false}>{t("No")}</Radio>
                    </Space>
                  </Radio.Group>
                  {formik.touched.NOTIFY && formik.errors.NOTIFY ? (
                    <div className="text-xs text-red-600">
                      {t(formik.errors.NOTIFY)}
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

export default DomainRequestModal;

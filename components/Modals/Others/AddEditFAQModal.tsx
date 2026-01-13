"use client";

import * as Yup from "yup";
import { useState } from "react";
import Axios from "@/utils/axios";
import dynamic from "next/dynamic";
import { ModalProps, Select } from "antd";
import { useTranslations } from "next-intl";
import { useMessage } from "@/hooks/useMessage";
import Modal from "@/components/Customized/Modal";
import Input from "@/components/Customized/Input";
import { ErrorMessage, Field, Form, Formik } from "formik";
import QuillEditor from "@/components/Customized/QuillEditor";

const { Option } = Select;

export interface IFAQ {
  ID?: number;
  TITLE: string;
  CONTENT: string;
  CATEGORY: string;
  VIDEO_URL?: string;
}

interface AddEditFAQModalProps extends ModalProps {
  faq?: IFAQ;
  onSuccess: (faq: IFAQ, isEdit: boolean) => void;
}

export default function AddEditFAQModal({
  faq,
  onSuccess,
  ...props
}: AddEditFAQModalProps) {
  const t = useTranslations("faq.modal");
  const message = useMessage();
  const [loading, setLoading] = useState(false);

  const isEdit = Boolean(faq?.ID);

  const [categories, setCategories] = useState<string[]>([
    "General",
    "Billing",
    "Technical",
    "Account",
  ]);

  const initialValues: IFAQ = {
    TITLE: faq?.TITLE ?? "",
    CONTENT: faq?.CONTENT ?? "",
    CATEGORY: faq?.CATEGORY ?? "",
    VIDEO_URL: faq?.VIDEO_URL ?? "",
  };

  const validationSchema = Yup.object({
    TITLE: Yup.string().required(t("titleRequired")),
    CONTENT: Yup.string().required(t("contentRequired")),
    CATEGORY: Yup.string().required(t("categoryRequired")),
    VIDEO_URL: Yup.string().url(t("invalidVideoUrl")).optional(),
  });

  const handleSubmit = async (values: IFAQ) => {
    try {
      setLoading(true);

      // API can be added back here later
      onSuccess(values, isEdit);
    } catch (err: any) {
      message.error(err?.response?.data?.message ?? t("somethingWentWrong"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
      enableReinitialize
    >
      {({ isValid, dirty, setFieldValue, resetForm, values }) => (
        <Modal
          {...props}
          centered
          width={600}
          title={isEdit ? t("editTitle") : t("addTitle")}
          okText={isEdit ? t("save") : t("create")}
          cancelText={t("cancel")}
          okButtonProps={{
            loading,
            disabled: !isValid || !dirty,
          }}
          cancelButtonProps={{ disabled: loading }}
          onOk={() => {
            const form: any = document.getElementById("faq-form");
            form?.dispatchEvent(
              new Event("submit", { cancelable: true, bubbles: true })
            );
          }}
          onCancel={() => {
            resetForm();
            // @ts-ignore
            props?.onCancel?.();
          }}
          maskClosable={false}
        >
          <Form id="faq-form">
            {/* Title */}
            <div className="mb-1.5 text-14 font-semibold">{t("title")}</div>
            <Field name="TITLE">
              {({ field }: any) => (
                <Input {...field} placeholder={t("titlePlaceholder")} />
              )}
            </Field>
            <ErrorMessage
              name="TITLE"
              component="div"
              className="text-red-500 text-xs mt-1"
            />

            {/* Category */}
            <div className="mt-4 mb-1.5 text-14 font-semibold">
              {t("category")}
            </div>
            <Select
              mode="tags"
              maxTagCount={1}
              className="w-full"
              placeholder={t("selectCategory")}
              value={values.CATEGORY ? [values.CATEGORY] : []}
              onChange={(vals) => {
                const value = vals[vals.length - 1]?.trim();
                if (!value) return;
                if (!categories.includes(value)) {
                  setCategories((prev) => [...prev, value]);
                }
                setFieldValue("CATEGORY", value);
              }}
            >
              {categories.map((cat) => (
                <Option key={cat} value={cat}>
                  {cat}
                </Option>
              ))}
            </Select>
            <ErrorMessage
              name="CATEGORY"
              component="div"
              className="text-red-500 text-xs mt-1"
            />

            {/* Content */}
            <div className="mt-4 mb-1.5 text-14 font-semibold">
              {t("content")}
            </div>
            <QuillEditor
              value={values.CONTENT}
              onChange={(val) => setFieldValue("CONTENT", val)}
            />
            <ErrorMessage
              name="CONTENT"
              component="div"
              className="text-red-500 text-xs mt-1"
            />

            {/* Video URL */}
            <div className="mt-4 mb-1.5 text-14 font-semibold">
              {t("videoUrl")}
            </div>
            <Field name="VIDEO_URL">
              {({ field }: any) => (
                <Input {...field} placeholder={t("videoUrlPlaceholder")} />
              )}
            </Field>
            <ErrorMessage
              name="VIDEO_URL"
              component="div"
              className="text-red-500 text-xs mt-1"
            />
          </Form>
        </Modal>
      )}
    </Formik>
  );
}

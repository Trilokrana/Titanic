"use client";

import * as Yup from "yup";
import { useState } from "react";
import supabase from "@/utils/supabase";
import { useTranslations } from "next-intl";
import { useMessage } from "@/hooks/useMessage";
import Modal from "@/components/Customized/Modal";
import Input from "@/components/Customized/Input";
import QuillEditor from "@/components/Customized/QuillEditor";
import { UploadOutlined, PlusOutlined } from "@ant-design/icons";
import type { UploadFile, UploadProps } from "antd";
import { ErrorMessage, Field, Form, Formik } from "formik";
import {
  ModalProps,
  Select,
  Upload,
  Button as AntButton,
  Divider,
  Space,
  Input as AntInput,
} from "antd";

const { Option } = Select;

/* ---------------- TYPES ---------------- */
export interface IResource {
  id?: string;
  title: string;
  content: string;
  category: string;
  subcategory?: string;
  video_url?: string;
  attachments?: string[];
}

interface AddEditResourceModalProps extends ModalProps {
  resource?: IResource;
  categories: string[];
  subcategoryMap: Record<string, string[]>;
  onSuccess: (resource: IResource, isEdit: boolean) => void;
}

/* ---------------- HELPERS ---------------- */
const mapUrlsToUploadFiles = (urls?: string[]): UploadFile[] => {
  if (!urls?.length) return [];
  return urls.map((url, i) => ({
    uid: `existing-${i}`,
    name: url.split("/").pop() || `attachment-${i + 1}`,
    status: "done",
    url,
  }));
};

/* ---------------- COMPONENT ---------------- */
export default function AddEditResourceModal({
  resource,
  categories,
  subcategoryMap,
  onSuccess,
  ...props
}: AddEditResourceModalProps) {
  const t = useTranslations("ResourceHub.modal");
  const message = useMessage();

  const isEdit = Boolean(resource?.id);

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [newCategory, setNewCategory] = useState("");
  const [newSubcategory, setNewSubcategory] = useState("");

  const initialValues = {
    title: resource?.title ?? "",
    content: resource?.content ?? "",
    category: resource?.category ?? "",
    subcategory: resource?.subcategory ?? "",
    video_url: resource?.video_url ?? "",
    attachments: mapUrlsToUploadFiles(resource?.attachments),
  };

  const validationSchema = Yup.object({
    title: Yup.string().min(3).required(t("titleRequired")),
    content: Yup.string().test(
      "not-empty-html",
      t("contentRequired"),
      (v) => !!v && v.replace(/<[^>]*>/g, "").trim().length > 0
    ),
    category: Yup.string().required(t("categoryRequired")),
    subcategory: Yup.string().optional(),
    video_url: Yup.string()
      .trim()
      .test(
        "loom-only",
        t("invalidVideoUrl"),
        (v) => !v || /^https:\/\/(www\.)?loom\.com/.test(v)
      ),
  });

  const uploadAttachments = async (files: UploadFile[]): Promise<string[]> => {
    if (!files.length) return [];
    setUploading(true);

    const urls: string[] = [];

    try {
      for (const file of files) {
        if (!file.originFileObj) continue;

        const f = file.originFileObj as File;
        const path = `resources/${Date.now()}_${f.name.replace(/\s+/g, "_")}`;

        const { error } = await supabase.storage
          .from("attachments")
          .upload(path, f);

        if (error) throw error;

        const { data } = supabase.storage
          .from("attachments")
          .getPublicUrl(path);

        urls.push(data.publicUrl);
      }

      return urls;
    } catch (err: any) {
      message.error(err.message || "Failed to upload attachment");
      return [];
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (values: typeof initialValues) => {
    try {
      setLoading(true);

      const existingAttachments = values.attachments
        .filter((f) => f.status === "done" && f.url)
        .map((f) => f.url as string);

      const newFiles = values.attachments.filter(
        (f) => f.originFileObj && f.status !== "done"
      );

      const newUrls =
        newFiles.length > 0 ? await uploadAttachments(newFiles) : [];

      const payload: IResource = {
        title: values.title,
        content: values.content,
        category: values.category,
        subcategory: values.subcategory || undefined,
        video_url: values.video_url || undefined,
        attachments: [...existingAttachments, ...newUrls],
      };

      if (isEdit) payload.id = resource?.id;

      onSuccess(payload, isEdit);
    } catch (err: any) {
      message.error(err.message ?? t("somethingWentWrong"));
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
      validateOnMount
    >
      {({ values, isValid, dirty, setFieldValue, resetForm }) => {
        const availableSubcategories = values.category
          ? (subcategoryMap[values.category] ?? [])
          : [];

        const uploadProps: UploadProps = {
          multiple: true,
          beforeUpload: () => false,
          fileList: values.attachments,
          onChange: ({ fileList }) => setFieldValue("attachments", fileList),
        };

        return (
          <Modal
            {...props}
            centered
            width={600}
            title={isEdit ? t("editTitle") : t("addTitle")}
            okText={isEdit ? t("save") : t("create")}
            cancelText={t("cancel")}
            okButtonProps={{
              loading: loading || uploading,
              disabled: !isValid || uploading || (!dirty && !isEdit),
            }}
            onOk={() =>
              document
                .getElementById("resource-form")
                ?.dispatchEvent(
                  new Event("submit", { bubbles: true, cancelable: true })
                )
            }
            onCancel={(e) => {
              resetForm();
              props.onCancel?.(e);
            }}
            maskClosable={false}
          >
            <Form id="resource-form" className="space-y-5">
              {/* Title */}
              <div>
                <div className="font-semibold mb-1">{t("title")}</div>
                <Field name="title">
                  {({ field }: any) => <Input {...field} />}
                </Field>
                <ErrorMessage
                  name="title"
                  component="div"
                  className="text-xs text-red-500 mt-1"
                />
              </div>

              {/* Category & Subcategory */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Category */}
                <div>
                  <div className="font-semibold mb-1">{t("category")}</div>
                  <Select
                    value={values.category || undefined}
                    className="w-full"
                    placeholder={t("selectCategory")}
                    onChange={(val) => {
                      setFieldValue("category", val);
                      setFieldValue("subcategory", "");
                    }}
                    dropdownRender={(menu) => (
                      <>
                        {menu}
                        <Divider style={{ margin: "8px 0" }} />
                        <Space style={{ padding: "0 8px 4px" }}>
                          <AntInput
                            placeholder={t("typeToAddCategory")}
                            value={newCategory}
                            onChange={(e) => setNewCategory(e.target.value)}
                          />
                          <AntButton
                            type="text"
                            icon={<PlusOutlined />}
                            onClick={() => {
                              if (!newCategory.trim()) return;
                              setFieldValue("category", newCategory.trim());
                              setNewCategory("");
                            }}
                          >
                            Add
                          </AntButton>
                        </Space>
                      </>
                    )}
                  >
                    {categories.map((cat) => (
                      <Option key={cat} value={cat}>
                        {cat}
                      </Option>
                    ))}
                  </Select>
                  <ErrorMessage
                    name="category"
                    component="div"
                    className="text-xs text-red-500 mt-1"
                  />
                </div>

                {/* Subcategory */}
                <div>
                  <div className="font-semibold mb-1">{t("subcategory")}</div>
                  <Select
                    value={values.subcategory || undefined}
                    disabled={!values.category}
                    className="w-full"
                    placeholder={
                      availableSubcategories.length === 0
                        ? t("typeToAddSubcategory")
                        : t("selectSubcategory")
                    }
                    onChange={(val) => setFieldValue("subcategory", val)}
                    dropdownRender={(menu) => (
                      <>
                        {menu}
                        <Divider style={{ margin: "8px 0" }} />
                        <Space style={{ padding: "0 8px 4px" }}>
                          <AntInput
                            placeholder={t("typeToAddSubcategory")}
                            value={newSubcategory}
                            onChange={(e) => setNewSubcategory(e.target.value)}
                          />
                          <AntButton
                            type="text"
                            icon={<PlusOutlined />}
                            onClick={() => {
                              if (!newSubcategory.trim()) return;
                              setFieldValue(
                                "subcategory",
                                newSubcategory.trim()
                              );
                              setNewSubcategory("");
                            }}
                          >
                            Add
                          </AntButton>
                        </Space>
                      </>
                    )}
                  >
                    {availableSubcategories.map((sub) => (
                      <Option key={sub} value={sub}>
                        {sub}
                      </Option>
                    ))}
                  </Select>
                </div>
              </div>

              {/* Content */}
              <div>
                <div className="font-semibold mb-1">{t("content")}</div>
                <QuillEditor
                  value={values.content}
                  onChange={(v) => setFieldValue("content", v)}
                />
                <ErrorMessage
                  name="content"
                  component="div"
                  className="text-xs text-red-500 mt-1"
                />
              </div>

              {/* Attachments */}
              <div>
                <div className="font-semibold mb-1">{t("attachments")}</div>
                <Upload {...uploadProps}>
                  <AntButton icon={<UploadOutlined />}>
                    {t("uploadAttachment")}
                  </AntButton>
                </Upload>
              </div>

              {/* Video URL */}
              <div>
                <div className="font-semibold mb-1">{t("videoUrl")}</div>
                <Field name="video_url">
                  {({ field }: any) => (
                    <Input
                      {...field}
                      placeholder="https://www.loom.com/share/..."
                    />
                  )}
                </Field>
                <ErrorMessage
                  name="video_url"
                  component="div"
                  className="text-xs text-red-500 mt-1"
                />
                <div className="text-xs text-gray-500 mt-1">
                  Only Loom links are supported
                </div>
              </div>
            </Form>
          </Modal>
        );
      }}
    </Formik>
  );
}

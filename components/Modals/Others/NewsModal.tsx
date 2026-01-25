"use client";

import dayjs from "dayjs";
import * as Yup from "yup";
import { useState } from "react";
import type { UploadFile } from "antd";
import supabase from "@/utils/supabase";
import { useTranslations } from "next-intl";
import { useMessage } from "@/hooks/useMessage";
import Modal from "@/components/Customized/Modal";
import Input from "@/components/Customized/Input";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { INewsItem } from "@/app/[locale]/(private)/admin/news/data";
import { UploadOutlined, UserOutlined, PictureOutlined } from "@ant-design/icons";
import {
  Select,
  Upload,
  Switch,
  DatePicker,
  Input as AntInput,
} from "antd";

const { Option } = Select;
const { TextArea } = AntInput;

interface NewsModalProps {
  open: boolean;
  news?: INewsItem | null;
  onCancel: () => void;
  onSuccess: (news: Partial<INewsItem>, isEdit: boolean) => void;
}

const mapUrlsToUploadFiles = (url?: string | null): UploadFile[] => {
  if (!url) return [];
  return [{
    uid: "existing-" + Date.now(),
    name: url.split("/").pop() || "image.jpg",
    status: "done" as const,
    url,
  }];
};

const uploadImage = async (file: File, type: "avatar" | "thumbnail"): Promise<string> => {
  const path = `news/${type}/${Date.now()}_${file.name.replace(/\s+/g, "_")}`;
  const { error } = await supabase.storage.from("attachments").upload(path, file);
  if (error) throw error;

  const { data } = supabase.storage.from("attachments").getPublicUrl(path);
  return data.publicUrl;
};

export default function NewsModal({ open, news, onCancel, onSuccess }: NewsModalProps) {
  const t = useTranslations("AdminNews");
  const message = useMessage();

  const isEdit = Boolean(news?.id);

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const initialValues = {
    type: news?.type ?? "news",
    title: news?.title ?? "",
    description: news?.description ?? "",
    author_name: news?.author_name ?? "",
    author_avatar: mapUrlsToUploadFiles(news?.author_avatar),
    thumbnail: mapUrlsToUploadFiles(news?.thumbnail),
    url: news?.url ?? "",
    published_at: news?.published_at ? dayjs(news.published_at) : null,
  };

  const validationSchema = Yup.object({
    title: Yup.string()
      .min(3, t("modal.titleMinLength"))
      .required(t("modal.titleRequired")),
    description: Yup.string()
      .test("not-empty", t("modal.descriptionRequired"), (v) => !!v?.trim())
      .required(t("modal.descriptionRequired")),
    author_name: Yup.string()
      .min(2, t("modal.authorMinLength"))
      .required(t("modal.authorRequired")),
    type: Yup.mixed<"news" | "blog">()
      .oneOf(["news", "blog"])
      .required(),
    url: Yup.string()
      .url(t("modal.invalidUrl"))
      .required(t("modal.urlRequired")),
  });

  const uploadSingleImage = async (
    files: UploadFile[],
    type: "avatar" | "thumbnail"
  ): Promise<string | undefined> => {
    if (!files.length) return undefined;

    const file = files[0];
    if (file.url && !file.originFileObj) {
      return file.url;
    }

    if (!file.originFileObj) return undefined;

    setUploading(true);
    try {
      return await uploadImage(file.originFileObj as File, type);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (values: typeof initialValues) => {
    try {
      setLoading(true);

      const author_avatar = await uploadSingleImage(values.author_avatar, "avatar");
      const thumbnail = await uploadSingleImage(values.thumbnail, "thumbnail");

      const payload: Partial<INewsItem> = {
        id: news?.id,
        type: values.type,
        title: values.title.trim(),
        description: values.description.trim(),
        author_name: values.author_name.trim(),
        author_avatar: author_avatar || undefined,
        thumbnail: thumbnail || undefined,
        url: values.url.trim(),
        published_at: values.published_at?.toISOString() ?? undefined,
      };
      onSuccess(payload, isEdit);
    } catch (err: any) {
      message.error(err.message || t("uploadError") || "Failed to upload image");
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
      {({ values, isValid, dirty, setFieldValue }) => (
        <Modal
          open={open}
          centered
          width={600}
          title={isEdit ? t("modal.editNews") : t("modal.createNews")}
          okText={isEdit ? t("modal.saveChanges") : t("modal.create")}
          cancelText={t("modal.cancel")}
          okButtonProps={{
            loading: loading || uploading,
            disabled: !isValid || uploading || (!dirty && isEdit),
          }}
          onOk={() =>
            document
              .getElementById("news-form")
              ?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }))
          }
          onCancel={onCancel}
          maskClosable={false}
        >
          <Form id="news-form" className="space-y-6">
            {/* Title */}
            <div>
              <div className="font-semibold mb-1">{t("modal.title")}</div>
              <Field name="title">
                {({ field }: any) => (
                  <Input {...field} className="w-full h-[40px]!" placeholder={t("modal.titlePlaceholder")} />
                )}
              </Field>
              <ErrorMessage name="title" component="div" className="text-xs text-red-500 mt-1" />
            </div>

            {/* Type + Author Name */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="font-semibold mb-1">{t("modal.type")}</div>
                <Field name="type">
                  {({ field, form }: any) => (
                    <Select
                      value={field.value}
                      onChange={(value) => form.setFieldValue(field.name, value)}
                      onBlur={field.onBlur}
                      className="w-full h-[40px]!"
                    >
                      <Option value="news">{t("modal.news")}</Option>
                      <Option value="blog">{t("modal.blog")}</Option>
                    </Select>
                  )}
                </Field>
                <ErrorMessage name="type" component="div" className="text-xs text-red-500 mt-1" />
              </div>

              <div>
                <div className="font-semibold mb-1">{t("modal.authorName")}</div>
                <Field name="author_name">
                  {({ field }: any) => <Input {...field} className="w-full h-[40px]!" />}
                </Field>
                <ErrorMessage name="author_name" component="div" className="text-xs text-red-500 mt-1" />
              </div>
            </div>

            {/* Publish switch + date */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <label className="flex items-center gap-2 font-medium">
                <Switch
                  checked={!!values.published_at}
                  onChange={(checked) => {
                    setFieldValue("published_at", checked ? dayjs() : null);
                  }}
                />
                {t("modal.publishedAt")}
              </label>

              {values.published_at && (
                <div>
                  <DatePicker
                    value={values.published_at}
                    showTime
                    format="YYYY-MM-DD HH:mm"
                    style={{ width: 220 }}
                    onChange={(date) => setFieldValue("published_at", date)}
                  />
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <div className="font-semibold mb-1">{t("modal.description")}</div>
              <Field name="description">
                {({ field }: any) => (
                  <TextArea
                    {...field}
                    rows={4}
                    placeholder={t("modal.descriptionPlaceholder")}
                  />
                )}
              </Field>
              <ErrorMessage name="description" component="div" className="text-xs text-red-500 mt-1" />
            </div>

            {/* Images */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="font-semibold mb-2 flex items-center gap-2">
                  {t("modal.authorAvatar")}
                  <UserOutlined className="text-gray-400" />
                </div>
                <Upload
                  listType="picture-card"
                  maxCount={1}
                  beforeUpload={() => false}
                  fileList={values.author_avatar}
                  accept="image/*"
                  onChange={({ fileList }) => setFieldValue("author_avatar", fileList)}
                >
                  {values.author_avatar.length < 1 && (
                    <div>
                      <UploadOutlined />
                      <div className="mt-2 text-xs">{t("modal.upload")}</div>
                    </div>
                  )}
                </Upload>
              </div>

              <div>
                <div className="font-semibold mb-2 flex items-center gap-2">
                  {t("modal.thumbnail")}
                  <PictureOutlined className="text-gray-400" />
                </div>
                <Upload
                  listType="picture-card"
                  maxCount={1}
                  beforeUpload={() => false}
                  fileList={values.thumbnail}
                  accept="image/*"
                  onChange={({ fileList }) => setFieldValue("thumbnail", fileList)}
                >
                  {values.thumbnail.length < 1 && (
                    <div>
                      <UploadOutlined />
                      <div className="mt-2 text-xs">{t("modal.upload")}</div>
                    </div>
                  )}
                </Upload>
              </div>
            </div>

            {/* URL */}
            <div>
              <div className="font-semibold mb-1">{t("modal.url")}</div>
              <Field name="url">
                {({ field }: any) => (
                  <Input
                    {...field}
                    placeholder={t("modal.urlPlaceholder")}
                    className="w-full h-[40px]!"
                  />
                )}
              </Field>
              <ErrorMessage name="url" component="div" className="text-xs text-red-500 mt-1" />
            </div>
          </Form>
        </Modal>
      )}
    </Formik>
  );
}
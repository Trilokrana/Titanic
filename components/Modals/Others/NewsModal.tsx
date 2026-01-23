"use client";

import * as Yup from "yup";
import { useState } from "react";
import supabase from "@/utils/supabase";
import { useTranslations } from "next-intl";
import { useMessage } from "@/hooks/useMessage";
import Modal from "@/components/Customized/Modal";
import Input from "@/components/Customized/Input";
import QuillEditor from "@/components/Customized/QuillEditor";
import { UploadOutlined, PlusOutlined, PictureOutlined, UserOutlined } from "@ant-design/icons";
import type { UploadFile, UploadProps } from "antd";
import { ErrorMessage, Field, Form, Formik } from "formik";
import {
  Select,
  Upload,
  Button as AntButton,
  Divider,
  Space,
  Input as AntInput,
  Switch,
  DatePicker,
} from "antd";
import dayjs from "dayjs";

const { Option } = Select;

/* ---------------- TYPES ---------------- */
export interface INewsItem {
  ID?: number;
  CREATED_AT?: string;
  UPDATED_AT?: string;
  TYPE: "blog" | "news";
  TITLE: string;
  DESCRIPTION: string;
  PUBLISHED_AT?: string | null;
  AUTHOR_NAME: string;
  AUTHOR_AVATAR?: string;
  THUMBNAIL?: string;
  URL?: string;
}

interface NewsModalProps {
  open: boolean;
  news?: INewsItem;
  onCancel: () => void;
  onSuccess: (news: INewsItem, isEdit: boolean) => void;
}

/* ---------------- HELPERS ---------------- */
const mapUrlsToUploadFiles = (urls?: string[]): UploadFile[] => {
  if (!urls?.length) return [];
  return urls.map((url, i) => ({
    uid: `existing-${i}`,
    name: url.split("/").pop() || `image-${i + 1}`,
    status: "done",
    url,
  }));
};

const uploadImage = async (file: File, type: "avatar" | "thumbnail"): Promise<string> => {
  const path = `news/${type}/${Date.now()}_${file.name.replace(/\s+/g, "_")}`;
  const { error } = await supabase.storage.from("news").upload(path, file);
  if (error) throw error;
  const { data } = supabase.storage.from("news").getPublicUrl(path);
  return data.publicUrl;
};

/* ---------------- COMPONENT ---------------- */
export default function NewsModal({ open, news, onCancel, onSuccess }: NewsModalProps) {
  const t = useTranslations("AdminNews");
  const message = useMessage();

  const isEdit = Boolean(news?.ID);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const initialValues: any = {
    TYPE: news?.TYPE ?? "news",
    TITLE: news?.TITLE ?? "",
    DESCRIPTION: news?.DESCRIPTION ?? "",
    AUTHOR_NAME: news?.AUTHOR_NAME ?? "",
    AUTHOR_AVATAR: mapUrlsToUploadFiles(news?.AUTHOR_AVATAR ? [news.AUTHOR_AVATAR] : []),
    THUMBNAIL: mapUrlsToUploadFiles(news?.THUMBNAIL ? [news.THUMBNAIL] : []),
    URL: news?.URL ?? "",
    PUBLISHED_AT: news?.PUBLISHED_AT ? dayjs(news.PUBLISHED_AT) : null,
  };

  const validationSchema = Yup.object({
    TITLE: Yup.string().min(3, t("titleMinLength")).required(t("titleRequired")),
    DESCRIPTION: Yup.string().test(
      "not-empty-html",
      t("descriptionRequired"),
      (v) => !!v && v.replace(/<[^>]*>/g, "").trim().length > 0
    ),
    AUTHOR_NAME: Yup.string().min(2).required(t("authorRequired")),
    TYPE: Yup.mixed<INewsItem["TYPE"]>().oneOf(["news", "blog"]).required(),
    URL: Yup.string().url(t("invalidUrl")).nullable(),
  });

  const uploadImages = async (files: UploadFile[], type: "avatar" | "thumbnail"): Promise<string[]> => {
    if (!files.length) return [];
    setUploading(true);
    try {
      const urls: string[] = [];
      for (const file of files) {
        if (!file.originFileObj) continue;
        const url = await uploadImage(file.originFileObj as File, type);
        urls.push(url);
      }
      return urls;
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (values: typeof initialValues) => {
    try {
      setLoading(true);

      // Handle uploads
      const existingAvatar = values.AUTHOR_AVATAR.filter((f: UploadFile) => f.url)?.[0]?.url;
      const newAvatarFiles = values.AUTHOR_AVATAR.filter((f: UploadFile) => f.originFileObj);
      const avatarUrls = existingAvatar ? [existingAvatar] : [];
      if (newAvatarFiles.length) {
        const newUrls = await uploadImages(newAvatarFiles, "avatar");
        avatarUrls.push(...newUrls);
      }

      const existingThumbnail = values.THUMBNAIL.filter((f: UploadFile) => f.url)?.[0]?.url;
      const newThumbnailFiles = values.THUMBNAIL.filter((f: UploadFile) => f.originFileObj);
      const thumbnailUrls = existingThumbnail ? [existingThumbnail] : [];
      if (newThumbnailFiles.length) {
        const newUrls = await uploadImages(newThumbnailFiles, "thumbnail");
        thumbnailUrls.push(...newUrls);
      }

      const payload: INewsItem = {
        ID: news?.ID,
        TYPE: values.TYPE,
        TITLE: values.TITLE,
        DESCRIPTION: values.DESCRIPTION,
        AUTHOR_NAME: values.AUTHOR_NAME,
        AUTHOR_AVATAR: avatarUrls[0] || undefined,
        THUMBNAIL: thumbnailUrls[0] || undefined,
        URL: values.URL || undefined,
        PUBLISHED_AT: values.PUBLISHED_AT?.toISOString() || null,
        UPDATED_AT: new Date().toISOString(),
      };

      onSuccess(payload, isEdit);
      message.success(isEdit ? t("updated") : t("created"));
    } catch (err: any) {
      message.error(err.message || t("uploadError"));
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
      {({ values, isValid, dirty, setFieldValue }) => (
        <Modal
          open={open}
          centered
          width={800}
          title={isEdit ? t("editNews") : t("createNews")}
          okText={isEdit ? t("saveChanges") : t("create")}
          cancelText={t("cancel")}
          okButtonProps={{
            loading: loading || uploading,
            disabled: !isValid || uploading || (!dirty && !isEdit),
          }}
          onOk={() => document.getElementById("news-form")?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }))}
          onCancel={onCancel}
          maskClosable={false}
        >
          <Form id="news-form" className="space-y-5 pt-2">
            {/* Row 1: Type + Title */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="font-semibold mb-1">{t("type")}</div>
                <Field name="TYPE">
                  {({ field }: any) => (
                    <Select {...field} className="w-full !h-[40px]">
                      <Option value="news">{t("news")}</Option>
                      <Option value="blog">{t("blog")}</Option>
                    </Select>
                  )}
                </Field>
                <ErrorMessage name="TYPE" component="div" className="text-xs text-red-500 mt-1" />
              </div>
              <div>
                <div className="font-semibold mb-1">{t("title")}</div>
                <Field name="TITLE">
                  {({ field }: any) => <Input {...field} />}
                </Field>
                <ErrorMessage name="TITLE" component="div" className="text-xs text-red-500 mt-1" />
              </div>
            </div>

            {/* Row 2: Author + Publish Toggle */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
              <div>
                <div className="font-semibold mb-1">{t("authorName")}</div>
                <Field name="AUTHOR_NAME">
                  {({ field }: any) => <Input {...field} />}
                </Field>
                <ErrorMessage name="AUTHOR_NAME" component="div" className="text-xs text-red-500 mt-1" />
              </div>
              <div className="text-right">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Field name="PUBLISHED_AT">
                    {({ field, form }: any) => (
                      <Switch
                        {...field}
                        checked={!!values.PUBLISHED_AT}
                        onChange={(checked: boolean) => {
                          if (checked) {
                            setFieldValue("PUBLISHED_AT", dayjs());
                          } else {
                            setFieldValue("PUBLISHED_AT", null);
                          }
                        }}
                      />
                    )}
                  </Field>
                  {t("published")}
                </label>
                {values.PUBLISHED_AT && (
                  <div className="text-xs text-gray-500 mt-1">
                    <DatePicker
                      value={values.PUBLISHED_AT}
                      showTime
                      style={{ width: 150 }}
                      onChange={(date) => setFieldValue("PUBLISHED_AT", date)}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            <div>
              <div className="font-semibold mb-1">{t("description")}</div>
              <QuillEditor
                value={values.DESCRIPTION}
                onChange={(v) => setFieldValue("DESCRIPTION", v)}
              />
              <ErrorMessage name="DESCRIPTION" component="div" className="text-xs text-red-500 mt-1" />
            </div>

            {/* Row 3: Avatar + Thumbnail Uploads */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="font-semibold mb-1 flex items-center gap-2">
                  {t("authorAvatar")}
                  <UserOutlined className="text-gray-400" />
                </div>
                <Upload
                  listType="picture-card"
                  maxCount={1}
                  beforeUpload={() => false}
                  fileList={values.AUTHOR_AVATAR}
                  onChange={({ fileList }) => setFieldValue("AUTHOR_AVATAR", fileList)}
                >
                  {values.AUTHOR_AVATAR.length < 1 && <UploadOutlined />}
                </Upload>
              </div>
              <div>
                <div className="font-semibold mb-1 flex items-center gap-2">
                  {t("thumbnail")}
                  <PictureOutlined className="text-gray-400" />
                </div>
                <Upload
                  listType="picture-card"
                  maxCount={1}
                  beforeUpload={() => false}
                  fileList={values.THUMBNAIL}
                  onChange={({ fileList }) => setFieldValue("THUMBNAIL", fileList)}
                >
                  {values.THUMBNAIL.length < 1 && <UploadOutlined />}
                </Upload>
              </div>
            </div>

            {/* URL */}
            <div>
              <div className="font-semibold mb-1">{t("url")}</div>
              <Field name="URL">
                {({ field }: any) => (
                  <Input {...field} placeholder="https://example.com/article" />
                )}
              </Field>
              <ErrorMessage name="URL" component="div" className="text-xs text-red-500 mt-1" />
              <div className="text-xs text-gray-500 mt-1">{t("urlOptional")}</div>
            </div>
          </Form>
        </Modal>
      )}
    </Formik>
  );
}
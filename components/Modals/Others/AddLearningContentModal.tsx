import { CheckMarkIcon, CloudDownloadIcon } from "@/components/Icons";
import { message, Radio, Select, Spin, Upload } from "antd";
import { useEffect, useState } from "react";
import Modal from "../../Customized/Modal";
import Axios from "@/utils/axios";
import Input from "@/components/Customized/Input";
import { useFormik } from "formik";
import useTranslation from "next-translate/useTranslation";
import Button from "@/components/Customized/Button";
import styled from "styled-components";
import supabase from "@/utils/supabase";
import { DeleteOutlined, LoadingOutlined } from "@ant-design/icons";
const { TextArea } = Input;
// @ts-ignore
import { v4 as uuidv4 } from "uuid";
import { AdminAddLearningContentSchema } from "@/schema/admin";

type ICustomRequest = {
  file: File;
  onSuccess: (response: any, file: File) => void;
  onError: (error: any) => void;
};

const StyledUpload = styled(Upload)`
  width: 100%;

  .ant-upload.ant-upload-select {
    width: 100% !important;
    height: 100px !important;
  }
`;

export default function AddLearningContentModal({ ...props }) {
  const { t } = useTranslation("global");
  const [isUploading, setIsUploading] = useState(false);
  const [thumbnailPublicUrl, setThumbnailPublicUrl] = useState<string | null>(
    null
  );

  const formik = useFormik({
    initialValues: {
      ID: props.contentToEdit?.ID ?? null,
      VIDEO_URL: props.contentToEdit?.VIDEO_URL ?? "",
      THUMBNAIL_URL: props.contentToEdit?.THUMBNAIL_URL ?? "",
      TITLE: props.contentToEdit?.TITLE ?? "",
      DESCRIPTION: props.contentToEdit?.DESCRIPTION ?? "",
      CATEGORY: props.contentToEdit?.CATEGORY ?? "",
      IS_ACTIVE: props.contentToEdit?.IS_ACTIVE ?? undefined,
    },
    enableReinitialize: true,
    validationSchema: AdminAddLearningContentSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        const res = await Axios.post(
          "/api/admin/learninghub/add-update-content",
          values
        );
        message.success(t("Content saved successfully"));
        resetForm();
        setThumbnailPublicUrl(null);
        props.onAddContent(res.data?.data[0]);
      } catch (error: any) {
        message.error(error.response?.data?.message || error.message);
      } finally {
        // @ts-ignore
        props.onCancel();
      }
    },
  });

  const beforeUpload = (file: any) => {
    const isJpgOrPng = file.type === "image/jpeg" || file.type === "image/png";
    if (!isJpgOrPng) {
      message.error("You can only upload JPG/PNG file!");
      return false;
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error("Image must smaller than 2MB!");
      return false;
    }
    return true;
  };

  const customRequest = async ({
    file,
    onSuccess,
    onError,
  }: ICustomRequest) => {
    setThumbnailPublicUrl(null);
    formik.setFieldValue("THUMBNAIL_URL", "");

    try {
      setIsUploading(true);
      const extension = file.name.split(".").pop();
      const fileName = `${uuidv4()}.${extension}`;
      const filePath = `thumbnails/${fileName}`;

      const { data, error } = await supabase.storage
        .from("learninghub")
        .upload(filePath, file);

      if (error) throw error;

      const publicUrlData = supabase.storage
        .from("learninghub")
        .getPublicUrl(data.path);

      formik.setFieldValue("THUMBNAIL_URL", fileName);
      setThumbnailPublicUrl(publicUrlData?.data?.publicUrl);
      onSuccess(null, file);
    } catch (error) {
      onError(error);
      message.error("Upload failed!");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Modal {...props} title="Add content" footer={null}>
      {props.open && (
        <form onSubmit={formik.handleSubmit}>
          <div>
            <StyledUpload
              name="avatar"
              listType="picture-card"
              className="avatar-uploader"
              showUploadList={false}
              beforeUpload={beforeUpload}
              // @ts-ignore
              customRequest={customRequest}
              disabled={isUploading}
            >
              <div className="flex flex-col gap-1">
                {isUploading ? (
                  <div className="space-y-2">
                    <div>
                      <Spin indicator={<LoadingOutlined spin />} size="small" />
                    </div>
                    <div> Uploading...</div>
                  </div>
                ) : (
                  <>
                    <p className="ant-upload-drag-icon flex justify-center items-center">
                      <CloudDownloadIcon />
                    </p>
                    <p className="ant-upload-text">
                      <span>Upload a thumbnail</span> <br />
                      <span className="text-14 text-gray-500">
                        Click or drag file to this area to upload
                      </span>
                    </p>
                  </>
                )}
              </div>
            </StyledUpload>
            {thumbnailPublicUrl ? (
              <div className="flex justify-between items-center">
                <div className="text-sm max-w-[300px] text-blue-500 truncate">
                  <a href={thumbnailPublicUrl} target="_blank">
                    {thumbnailPublicUrl}
                  </a>
                </div>
                <div className="w-min">
                  <Button
                    icon={<DeleteOutlined />}
                    size="small"
                    type="text"
                    onClick={() => {
                      setThumbnailPublicUrl(null);
                      formik.setFieldValue("THUMBNAIL_URL", "");
                    }}
                  />
                </div>
              </div>
            ) : (
              <></>
            )}
            {formik.touched.THUMBNAIL_URL && formik.errors.THUMBNAIL_URL ? (
              <div className="text-red-600 text-xs mt-1">
                {typeof formik.errors.THUMBNAIL_URL === "string"
                  ? formik.errors.THUMBNAIL_URL
                  : ""}
              </div>
            ) : null}
          </div>

          <div className="mt-[20px] grid gap-5">
            <div>
              <Input
                placeholder="Video URL"
                id="VIDEO_URL"
                name="VIDEO_URL"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.VIDEO_URL}
              />
              {formik.touched.VIDEO_URL && formik.errors.VIDEO_URL ? (
                <div className="text-red-600 text-xs mt-1">
                  {typeof formik.errors.VIDEO_URL === "string"
                    ? formik.errors.VIDEO_URL
                    : ""}
                </div>
              ) : null}
            </div>
            <div>
              <Input
                placeholder="Title"
                id="TITLE"
                name="TITLE"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.TITLE}
              />
              {formik.touched.TITLE && formik.errors.TITLE ? (
                <div className="text-red-600 text-xs mt-1">
                  {typeof formik.errors.TITLE === "string"
                    ? formik.errors.TITLE
                    : ""}
                </div>
              ) : null}
            </div>
            <div>
              <TextArea
                placeholder="Description"
                id="DESCRIPTION"
                name="DESCRIPTION"
                size="large"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.DESCRIPTION}
              />
              {formik.touched.DESCRIPTION && formik.errors.DESCRIPTION ? (
                <div className="text-red-600 text-xs mt-1">
                  {typeof formik.errors.DESCRIPTION === "string"
                    ? formik.errors.DESCRIPTION
                    : ""}
                </div>
              ) : null}
            </div>
            <div>
              <Select
                className="w-full"
                size="large"
                placeholder="Category"
                id="CATEGORY"
                onChange={(value) => formik.setFieldValue("CATEGORY", value)}
                onBlur={() => formik.setFieldTouched("CATEGORY", true)}
                value={formik.values.CATEGORY || undefined}
                options={["Platform", "Link building", "Guide"].map((c) => {
                  return {
                    label: c,
                    value: c,
                  };
                })}
              />

              {formik.touched.CATEGORY && formik.errors.CATEGORY ? (
                <div className="text-red-600 text-xs mt-1">
                  {typeof formik.errors.CATEGORY === "string"
                    ? formik.errors.CATEGORY
                    : ""}
                </div>
              ) : null}
            </div>
            <div>
              <Radio.Group
                onChange={(e) => {
                  formik.setFieldValue("IS_ACTIVE", e.target.value);
                }}
                value={formik.values.IS_ACTIVE}
              >
                <Radio value={true}>Active</Radio>
                <Radio value={false}>Deactive</Radio>
              </Radio.Group>
            </div>
            <Button
              type="primary"
              size="large"
              htmlType="submit"
              loading={formik.isSubmitting}
              className="w-full"
            >
              {t("Submit")}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}

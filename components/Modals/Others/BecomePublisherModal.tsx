import Button from "@/components/Customized/Button";
import Input from "@/components/Customized/Input";
import Modal from "@/components/Customized/Modal";
import { FeaturedIcon2, UploadCloudIcon } from "@/components/Icons";
import Show from "@/components/Others/Show";
import { useShared } from "@/context/SharedContext";
import { Currencies } from "@/data/currencies";
import { IAB_Categories } from "@/data/iab-cats";
import { LanguagesFilter } from "@/data/languages";
import {
  CustomerSubmitBatchSchema,
  CustomerSubmitSingleSiteSchema,
} from "@/schema/others";
import Axios from "@/utils/axios";
import supabase from "@/utils/supabase";
import {
  ModalProps,
  Radio,
  message,
  UploadFile,
  UploadProps,
  Upload,
  Select,
  Space,
  Checkbox,
} from "antd";
import { useFormik } from "formik";
import useTranslation from "next-translate/useTranslation";
import React, { useEffect, useState } from "react";
import styled from "styled-components";
// @ts-ignore
import { v4 as uuidv4 } from "uuid";
import * as Yup from "yup";

const { Dragger } = Upload;
const { Option } = Select;

type ICustomRequest = {
  file: File;
  onSuccess: (response: any, file: File) => void;
  onError: (error: any) => void;
};

interface IStep1Props extends ModalProps {
  setCurrentStep: (step: number) => void;
  setFormData: (data: object) => void;
}

interface IStep2Props extends ModalProps {
  setCurrentStep: (step: number) => void;
  setFormData: (data: object) => void;
}

interface IStep3Props extends ModalProps {
  setCurrentStep?: (step: number) => void;
  setFormData: (data: object) => void;
  isFormSubmitting: boolean;
  handleFormSubmit: (data: object) => void;
}

const StyledModal = styled(Modal)`
  .ant-modal-header {
    margin-bottom: 0;
    padding: 36px 48px 12px 48px;
  }

  .ant-modal-body {
    padding: 12px 0px 36px 0px;
  }
`;

const CustomPriceInput = styled(Input)`
  input#price {
    border-radius: 8px 0px 0px 8px !important;
    border-color: #eaecf0 !important;

    &::placeholder {
      color: #bfbfbf !important;
    }
  }
  input#price:hover {
    border-color: #687bf7 !important;
  }
  .ant-input-group-addon {
    background-color: transparent !important;
    border-color: #eaecf0 !important;
  }
  .ant-select-selection-search-input {
    height: 30px !important;
    border-color: #eaecf0 !important; /* Add this line */
    font-size: 14px !important;
  }
  .ant-select-selection-search-input:focus {
    box-shadow: none !important;
  }
  .ant-select-selection-item {
    // color: #bfbfbf !important;
  }
`;

const StyledDragger = styled(Dragger)`
  .ant-upload-drag {
    border: 2px solid #3e4fea;
    background: none;
  }
`;

const CustomRadio = styled(Radio)`
  span:first-child {
    width: 16px;
  }
  span:last-child {
    display: flex;
    width: 100%;
  }
`;

const CustomCheckbox = styled(Checkbox)`
  span:first-child {
    width: 16px;
  }
  span:last-child {
    display: flex;
    width: 100%;
  }
`;

const feedbackQuestions = [
  "This service is completely free for you.",
  "You have the freedom to decline any booking request without needing to provide a reason.",
  "You can request the removal of your website from our database at any time.",
  "We provide high-quality, editorial content for every article.",
  "If you prefer to write the content yourself, please include your price for the text.",
];

const BecomePublisherModal = (props: ModalProps) => {
  const { t } = useTranslation("global");
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({});
  const [isFormSubmitting, setFormSubmitting] = useState(false);
  const [displayWarning, setDisplayWarning] = useState(false);

  const handleFormSubmit = async (contactDetails: any) => {
    const dataToSend = { ...formData, ...contactDetails };

    try {
      setFormSubmitting(true);
      if (dataToSend.CSV_FILE_NAME?.length) {
        await Axios.post(`/api/others/submit-batch`, dataToSend);
      } else {
        await Axios.post(`/api/others/submit-domain`, dataToSend);
      }
      // @ts-ignore
      props.onCancel();
      setCurrentStep(1);
      message.success("Your request saved!");
    } catch (error: any) {
      message.error(error.response?.data?.message || "Something went wrong!");
    } finally {
      setFormSubmitting(false);
    }
  };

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
          {t("Become publisher")}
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
          setCurrentStep(1);
          setDisplayWarning(false);
        }
      }}
      maskClosable={!displayWarning}
      className="!w-[576px]"
    >
      <Show IF={!displayWarning}>
        <>
          {currentStep === 1 && (
            <Step1
              {...props}
              setCurrentStep={setCurrentStep}
              setFormData={setFormData}
            />
          )}
          {currentStep === 2 && (
            <Step2
              {...props}
              setCurrentStep={setCurrentStep}
              setFormData={setFormData}
            />
          )}
          {currentStep === 3 && (
            <Step3
              {...props}
              setFormData={setFormData}
              isFormSubmitting={isFormSubmitting}
              handleFormSubmit={handleFormSubmit}
            />
          )}
        </>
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
                setCurrentStep(1);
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

export default BecomePublisherModal;

// Component - Step 1 **
const Step1 = (props: IStep1Props) => {
  const { t, lang } = useTranslation("global");

  const [fileList, setFileList] = useState<UploadFile<any>[]>([]);

  const formik = useFormik({
    initialValues: {
      CSV_FILE_NAME: "",
    },
    validationSchema: Yup.object().shape({
      CSV_FILE_NAME: Yup.string().required(t("CSV file is required")),
    }),
    onSubmit: (values) => {
      props.setFormData((curr: any) => {
        return { ...curr, ...values };
      });
      props.setCurrentStep(3);
    },
  });

  const UploadInputProps: UploadProps = {
    name: "FILES",
    multiple: false,
    accept: ".CSV",
    fileList: fileList,
    onChange: (info) => {
      setFileList(info.fileList);
    },
    // @ts-ignore
    customRequest: async ({ file, onSuccess, onError }: ICustomRequest) => {
      try {
        // setIsUploading(true);
        const extension = file.name.split(".").pop();
        const fileName = `${uuidv4()}.${extension}`;
        const filePath = `batches/${fileName}`;

        const { data, error } = await supabase.storage
          .from("portfolio")
          .upload(filePath, file);

        if (error) throw error;

        formik.setFieldValue("CSV_FILE_NAME", fileName);
        onSuccess(null, file);
      } catch (error) {
        onError(error);
        message.error("Upload failed!");
      } finally {
        // setIsUploading(false);
      }
    },

    beforeUpload: (file: any) => {
      const isCsv = file.type === "text/csv";
      if (!isCsv) {
        message.error("You can only upload CSV file!");
        return false;
      }
      const isLt5M = file.size / 1024 / 1024 < 5;
      if (!isLt5M) {
        message.error("CSV must smaller than 5MB!");
        return false;
      }
      return true;
    },
    onRemove: () => {},
  };

  return (
    <div className="text-[#2B456B]">
      <div className="flex flex-col gap-[20px] border-b pb-[20px] px-[48px] leading-20">
        <div className="font-bold">
          {t(
            "We're delighted that you're considering registering as a publisher with Linkbroker! To add your website to our portfolio, please fill out the form below."
          )}
        </div>
        <div className="space-y-[6px]">
          <div className="font-bold">
            {t("Key information for publishers:")}
          </div>
          <div>
            <ul className="list-disc list-">
              {feedbackQuestions.map((item, i) => (
                <li className="ml-5">
                  <div className="-ml-1">{t(item)}</div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <form onSubmit={formik.handleSubmit}>
        <div className="flex flex-col gap-[24px] pt-[20px] px-[48px]">
          <div className="space-y-[6px]">
            <div className="font-bold text-20">{t("Batch upload")}</div>
            <div>
              <span className="font-bold">
                {t("Batch upload your Portfolio")}
              </span>{" "}
              {t("(upload a table, or Excel with multiple sheets).")}{" "}
              {t("Please")}{" "}
              <a
                className="text-[#3E4FEA] cursor-pointer"
                href={
                  lang === "de"
                    ? "https://api.linkbroker.de/storage/v1/object/public/public_files/Masterportfolio_DE.csv?t=2024-12-16T11%3A15%3A18.157Z"
                    : "https://api.linkbroker.de/storage/v1/object/public/public_files/Masterportfolio_EN.csv?t=2024-12-16T11%3A14%3A29.015Z"
                }
                target="_blank"
              >
                {t("download and fill the following template.")}
              </a>
            </div>
            <div>
              {props.open && (
                <StyledDragger {...UploadInputProps} maxCount={1}>
                  <p className="ant-upload-drag-icon flex justify-center items-center">
                    <div
                      className="w-[40px] h-[40px] border border-[#EAECF0] rounded-lg flex items-center justify-center"
                      style={{ boxShadow: "0px 1px 2px 0px #1018280D" }}
                    >
                      <UploadCloudIcon className="stroke-[#475467]" />
                    </div>
                  </p>
                  <p className="text-[#475467]">
                    <span className="font-semibold text-[#3E4FEA]">
                      {t("Click to upload")}
                    </span>{" "}
                    {t("or drag and drop")} <br />
                    {t("Only .CSV, .XLS and .XLSX files accepted!")}
                  </p>
                </StyledDragger>
              )}
            </div>
            {formik.touched.CSV_FILE_NAME && formik.errors.CSV_FILE_NAME ? (
              <div className="text-red-600 text-xs mt-1">
                {t(formik.errors.CSV_FILE_NAME)}
              </div>
            ) : null}
            <div className="">
              <Button
                variant="outlined"
                size="large"
                className="w-full !border !border-[#687bf7]"
                icon={<UploadCloudIcon className="w-5 h-5" />}
                onClick={() => props.setCurrentStep(2)}
              >
                {t("Submit single site")}
              </Button>
            </div>
          </div>

          <Button
            type="primary"
            size="large"
            htmlType="submit"
            loading={formik.isSubmitting}
          >
            {t("Next")}
          </Button>
        </div>
      </form>
    </div>
  );
};
// ** Component - Step 1

// Component - Step 2 **
const Step2 = (props: IStep2Props) => {
  const { t, lang } = useTranslation("global");

  const EXPLICIT_OPTIONS = [
    { label: "CBD/Cannabis", value: "CBD/Cannabis" },
    { label: "Tobacco/Vape", value: "Tobacco/Vape" },
    { label: "Gambling/Casino", value: "Gambling/Casino" },
    { label: "Adult/Dating", value: "Adult/Dating" },
    { label: "Crypto/Forex", value: "Crypto/Forex" },
  ];
  const formik = useFormik({
    initialValues: {
      DOMAIN: "",
      PRICE: "",
      CURRENCY: "EUR",
      LINK_TYPE: "",
      ADVERTISING_LABELLING: "",
      ADVERTISING_LABELLING_NOTES: "",
      DELIVERY_DAYS: "",
      GUARANTEED_ONLINE_FOR: "",
      GUARANTEED_ONLINE_FOR_NOTES: "",
      EXPLICIT_SUBJECTS: [],
      EXPLICIT_SUBJECTS_NOTES: "",
      IS_OWNER: null,
      IS_RESELLER: null,
      IS_RESELLER_NOTES: "",
      IS_OWNER_NOTES: "",
      NOTES: "",
      DISCOUNTS: "",
      NEW_CATEGORIES: [],
      NEW_TAGS: [],
      LANGUAGE: "",
      EXPLICIT_PRICE: null,
    },
    validationSchema: CustomerSubmitSingleSiteSchema,
    onSubmit: (values) => {
      props.setFormData((curr: any) => {
        return values;
      });
      props.setCurrentStep(3);
    },
  });
  return (
    <form className="text-[#2B456B]" onSubmit={formik.handleSubmit}>
      <div className="flex flex-col gap-[8px] pt-[20px] px-[48px]">
        <div className="text-20 font-bold">{t("Single submit")}</div>
        <div className="space-y-[24px]">
          <div className="space-y-[6px]">
            <label htmlFor="">
              <span className="font-bold">{t("Website")}</span>{" "}
              {t("(domain where you wish to publish guest articles)")}
            </label>
            <Input
              size="large"
              placeholder="URL"
              name="DOMAIN"
              autoComplete="off"
              value={formik.values.DOMAIN}
              onChange={(e) => {
                formik.setFieldValue("DOMAIN", e.target.value.toLowerCase());
              }}
              onBlur={formik.handleBlur}
              className="text-14"
            />
            {formik.touched.DOMAIN && formik.errors.DOMAIN ? (
              <div className="text-red-600 text-xs">
                {t(formik.errors.DOMAIN)}
              </div>
            ) : null}
          </div>
          <div className="space-y-[6px]">
            <label htmlFor="">
              {lang === "de" ? (
                <>
                  <span className="font-bold">Preis </span>
                  (Netto, für einen Gastartikel, wir liefern den Text)
                </>
              ) : (
                <>
                  <span className="font-bold">Price, currency </span>
                  (excluding VAT, for one guest post; we supply the content)
                </>
              )}
            </label>
            <CustomPriceInput
              id="price"
              size="large"
              placeholder={t("Price")}
              autoComplete="off"
              name="PRICE"
              value={formik.values.PRICE}
              onChange={formik.handleChange}
              className="text-14"
              addonAfter={
                <Select
                  defaultValue="EUR"
                  id="CURRENCY"
                  value={formik.values.CURRENCY}
                  className="text-14"
                  onChange={(value) => formik.setFieldValue("CURRENCY", value)}
                >
                  {Currencies.map((item) => (
                    <Option value={item.code}>{item.code}</Option>
                  ))}
                </Select>
              }
            />
            {formik.touched.PRICE && formik.errors.PRICE && (
              <div className="text-red-600 text-xs">
                {t(formik.errors.PRICE)}
              </div>
            )}
            {formik.touched.CURRENCY && formik.errors.CURRENCY && (
              <div className="text-red-600 text-xs">
                {t(formik.errors.CURRENCY)}
              </div>
            )}
          </div>
          <div className="space-y-[6px]">
            <label htmlFor="NEW_CATEGORIES">
              <span className="font-bold">{t("Categories")}</span>{" "}
              {t("(select categories of your domain)")}
            </label>

            <Select
              className="!w-full !h-[44px]"
              mode="multiple"
              id="NEW_CATEGORIES"
              value={formik.values.NEW_CATEGORIES}
              placeholder={t("Category")}
              size="large"
              onChange={(value) =>
                formik.setFieldValue("NEW_CATEGORIES", value)
              }
              options={IAB_Categories.map((c) => ({
                value: c,
                label: t(c),
              }))}
            />

            {formik.touched.NEW_CATEGORIES && formik.errors.NEW_CATEGORIES ? (
              <div className="text-red-600 text-xs">
                {t(
                  Array.isArray(formik.errors.NEW_CATEGORIES)
                    ? formik.errors.NEW_CATEGORIES.join(", ")
                    : formik.errors.NEW_CATEGORIES
                )}
              </div>
            ) : null}
          </div>
          <div className="space-y-[6px]">
            <label htmlFor="NEW_TAGS">
              <span className="font-bold">{t("Tags")}</span>{" "}
              {t("(select tags)")}
            </label>

            <Select
              mode="multiple"
              className="!w-full !h-[44px]"
              placeholder={t("Tags")}
              id="NEW_TAGS"
              value={formik.values.NEW_TAGS}
              size="large"
              onChange={(value) => formik.setFieldValue("NEW_TAGS", value)}
              options={IAB_Categories.map((c) => ({
                value: c,
                label: t(c),
              }))}
            />

            {formik.touched.NEW_TAGS && formik.errors.NEW_TAGS ? (
              <div className="text-red-600 text-xs">
                {t(
                  Array.isArray(formik.errors.NEW_TAGS)
                    ? formik.errors.NEW_TAGS.join(", ")
                    : formik.errors.NEW_TAGS
                )}
              </div>
            ) : null}
          </div>
          <div className="space-y-[6px]">
            <label htmlFor="LANGUAGE">
              <span className="font-bold">{t("Language")}</span>{" "}
              {t("(select site's language)")}
            </label>

            <Select
              id="LANGUAGE"
              className="!w-full !h-[44px]"
              placeholder="Language"
              showSearch
              optionFilterProp="label"
              value={formik.values.LANGUAGE || undefined}
              size="large"
              onChange={(value) => formik.setFieldValue("LANGUAGE", value)}
              options={LanguagesFilter.map((item) => {
                return {
                  value: item.toLocaleUpperCase(),
                  label: item.toLocaleUpperCase(),
                };
              })}
            />

            {formik.touched.LANGUAGE && formik.errors.LANGUAGE ? (
              <div className="text-red-600 text-xs">
                {t(formik.errors.LANGUAGE)}
              </div>
            ) : null}
          </div>
        </div>
      </div>
      <div className="font-bold text-[20px] pt-[20px] px-[48px]">
        {t("Content Partnership Details")}
      </div>
      <div className="space-y-[24px] pt-[10px] px-[48px]">
        <div className="flex flex-col gap-[6px]">
          <label htmlFor="">
            <span className="font-bold">
              {t("Which types of links are accepted?")}
            </span>
          </label>
          <Radio.Group
            name="LINK_TYPE"
            value={formik.values.LINK_TYPE}
            onChange={formik.handleChange}
          >
            <Space direction="vertical">
              <Radio value={"DOFOLLOW"} className="text-[#667085]">
                Dofollow
              </Radio>
              <Radio value={"NOFOLLOW"} className="!text-[#667085]">
                Nofollow ({t("not recommended")})
              </Radio>
              <Radio value={"OPTIONAL"} className="!text-[#667085]">
                Optional
              </Radio>
            </Space>
          </Radio.Group>
          {formik.touched.LINK_TYPE && formik.errors.LINK_TYPE && (
            <div className="text-red-600 text-xs">
              {t(formik.errors.LINK_TYPE)}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-[6px]">
          <label htmlFor="">
            <span className="font-bold">
              {t("Will the article be marked or tagged?")}
            </span>{" "}
            (Advertorial, Promo, Guest etc)
          </label>
          <Radio.Group
            name="ADVERTISING_LABELLING"
            value={formik.values.ADVERTISING_LABELLING}
            onChange={formik.handleChange}
          >
            <Space direction="vertical" className="w-full">
              <Radio value="YES" className="text-[#667085]">
                {t("Yes_simple")}
              </Radio>
              <Radio value="NO" className="!text-[#667085]">
                {t("No")}
              </Radio>
              <Radio value="OPTIONAL" className="!text-[#667085]">
                Optional
              </Radio>
              <CustomRadio
                value="OTHER"
                className="!text-[#667085] w-full !flex"
              >
                <div className="flex gap-2 min-w-full w-full">
                  <div> {t("Other")}:</div>
                  <input
                    className="outline-none border-b flex-1 w-full"
                    name="ADVERTISING_LABELLING_NOTES"
                    autoComplete="off"
                    value={formik.values.ADVERTISING_LABELLING_NOTES}
                    onChange={formik.handleChange}
                  />
                </div>
              </CustomRadio>
            </Space>
          </Radio.Group>
          {formik.touched.ADVERTISING_LABELLING &&
            formik.errors.ADVERTISING_LABELLING && (
              <div className="text-red-600 text-xs">
                {t(formik.errors.ADVERTISING_LABELLING)}
              </div>
            )}
          {formik.touched.ADVERTISING_LABELLING_NOTES &&
            formik.errors.ADVERTISING_LABELLING_NOTES && (
              <div className="text-red-600 text-xs">
                {t(formik.errors.ADVERTISING_LABELLING_NOTES)}
              </div>
            )}
        </div>
        <div className="flex flex-col gap-[6px]">
          <label htmlFor="">
            <span className="font-bold">
              {t("What is your processing time?")}
            </span>{" "}
            {t("(when we provide the article)")}
          </label>
          <Input
            placeholder={t("In days")}
            name="DELIVERY_DAYS"
            autoComplete="off"
            value={formik.values.DELIVERY_DAYS}
            onChange={formik.handleChange}
            className="text-14"
          />
          {formik.touched.DELIVERY_DAYS && formik.errors.DELIVERY_DAYS && (
            <div className="text-red-600 text-xs">
              {t(formik.errors.DELIVERY_DAYS)}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-[6px]">
          <label htmlFor="">
            <span className="font-bold">
              {t("How long will the article remain online for?")}
            </span>
          </label>
          <Radio.Group
            name="GUARANTEED_ONLINE_FOR"
            value={formik.values.GUARANTEED_ONLINE_FOR}
            onChange={formik.handleChange}
          >
            <Space direction="vertical" className="w-full">
              <Radio value={"LIFETIME"} className="text-[#667085]">
                {t("Permanently")}
              </Radio>
              <Radio value={"12"} className="!text-[#667085]">
                {t("1 year (not recommended, significantly fewer bookings)")}
              </Radio>
              <Radio value={"24"} className="!text-[#667085]">
                {t("2 years (not recommended, significantly fewer bookings)")}
              </Radio>
              <CustomRadio
                value={"OTHER"}
                className="!text-[#667085] w-full !flex"
              >
                <div className="flex gap-2 min-w-full w-full">
                  <div> {t("Other")}:</div>
                  <input
                    className="outline-none border-b flex-1 w-full text-14"
                    name="GUARANTEED_ONLINE_FOR_NOTES"
                    autoComplete="off"
                    value={formik.values.GUARANTEED_ONLINE_FOR_NOTES}
                    onChange={formik.handleChange}
                  />
                </div>
              </CustomRadio>
            </Space>
          </Radio.Group>
          {formik.touched.GUARANTEED_ONLINE_FOR &&
            formik.errors.GUARANTEED_ONLINE_FOR && (
              <div className="text-red-600 text-xs">
                {t(formik.errors.GUARANTEED_ONLINE_FOR)}
              </div>
            )}
          {formik.touched.GUARANTEED_ONLINE_FOR_NOTES &&
            formik.errors.GUARANTEED_ONLINE_FOR_NOTES && (
              <div className="text-red-600 text-xs">
                {t(formik.errors.GUARANTEED_ONLINE_FOR_NOTES)}
              </div>
            )}
        </div>
        <div className="flex flex-col gap-[6px]">
          <label htmlFor="">
            <span className="font-bold">
              {t("Which of the topics below do you allow on your domain?")}{" "}
            </span>
            {t("(choose all applicable)")}
          </label>
          <Checkbox.Group
            onChange={(val) => {
              // @ts-ignore
              if (!val.includes("OTHER")) {
                formik.setFieldValue("EXPLICIT_SUBJECTS_NOTES", "");
              }
              formik.setFieldValue(
                "EXPLICIT_SUBJECTS",
                val.filter((v) => v !== "")
              );
            }}
            value={formik.values.EXPLICIT_SUBJECTS}
          >
            <Space direction="vertical" className="w-full">
              {EXPLICIT_OPTIONS.map((item, i) => (
                <Checkbox key={i} value={item.value} className="text-[#667085]">
                  {t(item.label)}
                </Checkbox>
              ))}
              <CustomCheckbox
                value={"OTHER"}
                className="!text-[#667085] w-full !flex"
              >
                <div className="flex gap-2 min-w-full">
                  <div> {t("Other")}:</div>
                  <input
                    className="outline-none border-b flex-1 w-full text-14"
                    name="EXPLICIT_SUBJECTS_NOTES"
                    autoComplete="off"
                    value={formik.values.EXPLICIT_SUBJECTS_NOTES}
                    onChange={formik.handleChange}
                  />
                </div>
              </CustomCheckbox>
            </Space>
          </Checkbox.Group>
          {formik.touched.EXPLICIT_SUBJECTS &&
          formik.errors.EXPLICIT_SUBJECTS ? (
            <div className="text-red-600 text-xs">
              {t(
                Array.isArray(formik.errors.EXPLICIT_SUBJECTS)
                  ? formik.errors.EXPLICIT_SUBJECTS.join(", ")
                  : formik.errors.EXPLICIT_SUBJECTS || ""
              )}
            </div>
          ) : null}
        </div>
        <div className="flex flex-col gap-[6px]">
          <label htmlFor="">
            <span className="font-bold">
              {t("Are you the owner of the domain?")}
            </span>
          </label>
          <Radio.Group
            name="IS_OWNER"
            value={formik.values.IS_OWNER}
            onChange={formik.handleChange}
          >
            <Space direction="vertical" className="w-full">
              <Radio value={true} className="text-[#667085]">
                {t("Yes_simple")}
              </Radio>
              <Radio value={false} className="!text-[#667085]">
                {t("No")}
              </Radio>
              <CustomRadio
                value={undefined}
                className="!text-[#667085] w-full !flex"
              >
                <div className="flex gap-2 min-w-full">
                  <div> {t("Other")}:</div>
                  <input
                    className="outline-none border-b flex-1 w-full text-14"
                    name="IS_OWNER_NOTES"
                    autoComplete="off"
                    value={formik.values.IS_OWNER_NOTES}
                    onChange={formik.handleChange}
                  />
                </div>
              </CustomRadio>
            </Space>
          </Radio.Group>
          {formik.touched.IS_OWNER && formik.errors.IS_OWNER && (
            <div className="text-red-600 text-xs">
              {t(formik.errors.IS_OWNER)}
            </div>
          )}
          {formik.touched.IS_OWNER_NOTES && formik.errors.IS_OWNER_NOTES && (
            <div className="text-red-600 text-xs">
              {t(formik.errors.IS_OWNER_NOTES)}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-[6px]">
          <label htmlFor="">
            <span className="font-bold">{t("Are you reseller?")}</span>
          </label>
          <Radio.Group
            name="IS_RESELLER"
            value={formik.values.IS_RESELLER}
            onChange={formik.handleChange}
          >
            <Space direction="vertical" className="w-full">
              <Radio value={true} className="text-[#667085]">
                {t("Yes_simple")}
              </Radio>
              <Radio value={false} className="!text-[#667085]">
                {t("No")}
              </Radio>
              <CustomRadio
                value={undefined}
                className="!text-[#667085] w-full !flex"
              >
                <div className="flex gap-2 min-w-full">
                  <div> {t("Other")}:</div>
                  <input
                    className="outline-none border-b flex-1 w-full text-14"
                    name="IS_RESELLER_NOTES"
                    autoComplete="off"
                    value={formik.values.IS_RESELLER_NOTES}
                    onChange={formik.handleChange}
                  />
                </div>
              </CustomRadio>
            </Space>
          </Radio.Group>
          {formik.touched.IS_RESELLER && formik.errors.IS_RESELLER && (
            <div className="text-red-600 text-xs">
              {t(formik.errors.IS_RESELLER)}
            </div>
          )}
          {formik.touched.IS_RESELLER_NOTES &&
            formik.errors.IS_RESELLER_NOTES && (
              <div className="text-red-600 text-xs">
                {t(formik.errors.IS_RESELLER_NOTES)}
              </div>
            )}
        </div>
        <div className="flex flex-col gap-[6px]">
          <label htmlFor="">
            <span className="font-bold">{t("Explicit Content Price")}</span> 
            {formik.values.EXPLICIT_SUBJECTS.length === 0 && <span> (Optional)</span>}
          </label>
          <Input
            placeholder={t("Your answer")}
            name="EXPLICIT_PRICE"
            autoComplete="off"
            value={formik.values.EXPLICIT_PRICE ?? undefined}
            onChange={formik.handleChange}
            className="text-14"
          />
          {formik.touched.EXPLICIT_PRICE && formik.errors.EXPLICIT_PRICE && (
            <div className="text-red-600 text-xs">
              {t(formik.errors.EXPLICIT_PRICE)}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-[6px]">
          <label htmlFor="">
            <span className="font-bold">{t("Discounts")}</span> (Optional)
          </label>
          <Input
            placeholder={t("Your answer")}
            name="DISCOUNTS"
            autoComplete="off"
            value={formik.values.DISCOUNTS}
            onChange={formik.handleChange}
            className="text-14"
          />
          {formik.touched.DISCOUNTS && formik.errors.DISCOUNTS && (
            <div className="text-red-600 text-xs">
              {t(formik.errors.DISCOUNTS)}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-[6px]">
          <label htmlFor="">
            <span className="font-bold">{t("Comments_simple")}</span> (Optional)
          </label>
          <Input
            placeholder={t("Your answer")}
            name="NOTES"
            autoComplete="off"
            value={formik.values.NOTES}
            onChange={formik.handleChange}
            className="text-14"
          />
          {formik.touched.NOTES && formik.errors.NOTES && (
            <div className="text-red-600 text-xs">{t(formik.errors.NOTES)}</div>
          )}
        </div>
      </div>
      <div className="mt-[24px] flex gap-4 px-[48px]">
        <Button size="large" block onClick={() => props.setCurrentStep(1)}>
          {t("Back")}
        </Button>
        <Button type="primary" size="large" block htmlType="submit">
          {t("Next_simple")}
        </Button>
      </div>
    </form>
  );
};
// ** Component - Step 2

// Component - Step 3 **
const Step3 = React.memo((props: IStep3Props) => {
  const { t } = useTranslation("global");
  const formik = useFormik({
    initialValues: {
      FNAME: "",
      LNAME: "",
      EMAIL: "",
      PHONE: "",
    },
    validationSchema: CustomerSubmitBatchSchema.omit(["CSV_FILE_NAME"]),
    onSubmit: (values) => {
      props.handleFormSubmit(values);
    },
  });
  return (
    <form className="text-[#2B456B]" onSubmit={formik.handleSubmit}>
      <div className="font-bold text-[20px] leading-[30px] mb-[8px] px-[48px]">
        {t("Contact")}
      </div>

      <div className="space-y-[24px] px-[48px] leading-20">
        <div className="space-y-[6px]">
          <label htmlFor="">
            <span className="font-bold">{t("First name")}</span>
          </label>
          <Input
            size="large"
            placeholder="Max"
            name="FNAME"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.FNAME}
            className="text-14"
          />
          {formik.touched.FNAME && formik.errors.FNAME ? (
            <div className="text-red-600 text-xs">{t(formik.errors.FNAME)}</div>
          ) : null}
        </div>
        <div className="space-y-[6px]">
          <label htmlFor="">
            <span className="font-bold">{t("Surname")}</span>
          </label>
          <Input
            size="large"
            placeholder="Mustermann"
            name="LNAME"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.LNAME}
            className="text-14"
          />
          {formik.touched.LNAME && formik.errors.LNAME ? (
            <div className="text-red-600 text-xs">{t(formik.errors.LNAME)}</div>
          ) : null}
        </div>
        <div className="space-y-[6px]">
          <label htmlFor="">
            <span className="font-bold">Email</span>
          </label>
          <Input
            size="large"
            placeholder="hi@mail.de"
            name="EMAIL"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.EMAIL}
            className="text-14"
          />
          {formik.touched.EMAIL && formik.errors.EMAIL ? (
            <div className="text-red-600 text-xs">{t(formik.errors.EMAIL)}</div>
          ) : null}
        </div>
        <div className="space-y-[6px]">
          <label htmlFor="">
            <span className="font-bold">{t("Phone Number")}</span> (
            {t("so we can reach you for urgent booking requests")})
          </label>
          <Input
            size="large"
            placeholder="+49 69 1234 5678"
            name="PHONE"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.PHONE}
            className="text-14"
          />
          {formik.touched.PHONE && formik.errors.PHONE ? (
            <div className="text-red-600 text-xs">{t(formik.errors.PHONE)}</div>
          ) : null}
        </div>
      </div>
      <div className="mt-[24px] px-[48px]">
        <Button
          type="primary"
          htmlType="submit"
          size="large"
          block
          loading={props.isFormSubmitting}
        >
          {t("Submit")}
        </Button>
      </div>
    </form>
  );
});
// ** Component - Step 3

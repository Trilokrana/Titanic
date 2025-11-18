import { OrdersColorfulIcon, XIcon } from "@/components/Icons";
import Axios from "@/utils/axios";
import supabase from "@/utils/supabase";
import { ModalProps } from "flowbite-react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import useTranslation from "next-translate/useTranslation";
import { useEffect, useRef, useState } from "react";
import FormButton from "../../Customized/FormButton";

import InputSelect from "@/components/Customized/InputSelect";
import { Countries } from "@/data/countries";
import { CustomizePressReleaseOrderSchema } from "@/schema/order";
import { IPressReleaseOrder } from "@/types/press-release";
import {
  Button,
  Checkbox,
  Select,
  Steps,
  Upload,
  UploadFile,
  UploadProps,
  message,
} from "antd";
import clsx from "clsx";
import styled from "styled-components";
import DrawerModal from "../Others/DrawerModal";
import { PR_LANGUAGE, PR_TOPICS, PR_TYPES } from "@/data/press-release";
import { a2a_compare, extractKeys } from "@/utils/functions";
const { Dragger } = Upload;

const CustomDragger = styled(Dragger)`
  & .ant-upload {
    border: none !important;
    background: none !important;
  }
`;

const FIELDS = {
  STEP1: [
    "LINK_TARGET",
    "ANCHOR_TEXT",
    "LANGUAGE",
    "TOPIC",
    "TYPE",
    "TITLE",
    "YOUTUBE_VIDEO",
    "NOTES",
    "FILES",
  ],
  STEP2: [
    "COMPANY_NAME",
    "COMPANY_FNAME",
    "COMPANY_LNAME",
    "COMPANY_ADDRESS",
    "COMPANY_COUNTRY",
    "COMPANY_CITY",
    "COMPANY_POSTAL_CODE",
    "COMPANY_EMAIL",
    "COMPANY_WEBSITE",
    "COMPANY_DESCRIPTION",
  ],
};

interface CustomizePressReleaseOrderModalProps extends ModalProps {
  order: IPressReleaseOrder;
  onCustomizeComplete: (updatedOrder: IPressReleaseOrder) => void;
}

export default function CustomizePressReleaseOrderModal({
  order,
  onCustomizeComplete,
  ...props
}: CustomizePressReleaseOrderModalProps) {
  const { t, lang } = useTranslation("global");
  const [files, setFiles] = useState<UploadFile[]>([] as UploadFile[]);

  const [sameAsCompany, setSameAsCompany] = useState(false);
  const [step, setStep] = useState(1);

  const formikRef = useRef<any>(null);

  const UploadInputProps = (callback: (v: any) => void) => {
    let props: UploadProps = {
      name: "FILES",
      multiple: false,
      accept: ".jpg,.png,.jpeg,.webp",
      // Limit file size to 10MB
      beforeUpload(file) {
        const isLt10MB = file.size / 1024 / 1024 < 10;
        if (!isLt10MB) {
          message.error("File must be smaller than 10MB!");
        }
        return isLt10MB || Upload.LIST_IGNORE; // Prevent upload if file is too large
      },
      // @ts-ignore
      customRequest: ({ onSuccess }) => onSuccess("ok"),
      onChange(info) {
        const { status } = info.file;
        if (status === "done") {
          // @ts-ignore
          setFiles(info.fileList);
          callback(info.fileList);
        }
      },
      onDrop(e) {
        // @ts-ignore
        setFiles(e.dataTransfer.files);
        callback(e.dataTransfer.files);
      },
      onRemove(e) {
        setFiles((curr) => {
          curr = curr.filter((i) => i.uid !== e.uid);
          callback(curr.length ? curr : null);
          return [...curr];
        });
      },
    };
    return props;
  };

  const handleUploadFiles = async () => {
    let publicUrls: string[] = [];

    if (files.length) {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]?.originFileObj;

        if (!!file) {
          let extenstion = file.name.split(".").reverse()[0];

          const { data, error } = await supabase.storage
            .from("orders")
            // @ts-ignore
            .upload(`contents/${order.ID}-${i + 1}.${extenstion}`, file, {
              cacheControl: "3600",
              upsert: true,
            });

          if (!!error) {
            console.log(error);
            message.error(`${t("UPLOAD_FAILED")}`);
            break;
          }

          let publicUrl = supabase.storage
            .from("orders")
            .getPublicUrl(data.path);

          publicUrls.push(publicUrl.data.publicUrl);
        }
      }

      message.success(`${t("FILES_UPLOADED")}`);
    }

    return publicUrls;
  };

  const handleSubmit = async (
    { A_DDITIONAL_INFORMATION, FILES, UPLOAD_FILE, dial_code, ...values }: any,
    { resetForm }: any
  ) => {
    let _FILES = await handleUploadFiles();

    let dataToSend: IPressReleaseOrder = {
      lang,
      ORDER_ID: order.ID,
      ...values,
      STATUS: "CUSTOMIZED",
      IMAGE: _FILES?.length ? _FILES[0] : null,
    };

    let respOrder = await Axios.post(
      "/api/v2/press-release/customize",
      dataToSend
    ).then((res) => res.data);

    if (!!!respOrder?.ID) {
      return message.error(t("SOMETHING_WRONG"));
    } else {
      resetForm();
      onCustomizeComplete(respOrder);
      message.success(`${t("ORDER_CUSTOMIZED")}`);
    }
  };

  const handleNext = async () => {
    let errors = await formikRef?.current?.validateForm();

    if (step == 1) {
      let filteredErrors = extractKeys(errors, FIELDS.STEP1);
      console.log(filteredErrors);
      if (Object.keys(filteredErrors)?.length) {
        formikRef?.current?.setErrors(filteredErrors);
        return formikRef?.current?.setTouched(
          Object.fromEntries(
            Object.keys(filteredErrors).map((key) => [key, true])
          )
        );
      } else {
        return setStep(2);
      }
    }

    if (step == 2) {
      let filteredErrors = extractKeys(errors, FIELDS.STEP2);
      if (Object.keys(filteredErrors)?.length) {
        formikRef?.current?.setErrors(filteredErrors);
        return formikRef?.current?.setTouched(
          Object.fromEntries(
            Object.keys(filteredErrors).map((key) => [key, true])
          )
        );
      } else {
        return setStep(3);
      }
    }

    setStep((step) => step + 1);
  };

  useEffect(() => {
    console.log(formikRef?.current?.errors);
  }, [formikRef?.current?.errors]);

  return (
    <DrawerModal open={props.show} onClose={props.onClose}>
      <article className="py-8 px-10 bg-white rounded-md relative w-full max-w-[695px] pb-10 flex flex-col overflow-y-auto h-full">
        <header className="flex items-center">
          <OrdersColorfulIcon className="h-[40px] w-[40px]" />

          <div className="flex-1 ml-5 font-semibold text-content">
            <div className="text-20 leading-[30px]">{t("Customize Order")}</div>
          </div>

          <button
            onClick={props.onClose}
            className="h-[32px] w-[32px] rounded-md flex justify-center items-center text-content text-16 font-medium bg-secondary hover:opacity-70"
          >
            <XIcon className="h-[16px] w-[16px] text-primary" />
          </button>
        </header>

        <hr className="h-[1px] mt-6 border-outline-2" />

        <Steps
          current={step - 1}
          onChange={(_step) => {
            setStep(_step + 1);
          }}
          className="mt-8 mb-4"
          items={[
            { title: t("Information") },
            { title: t("Company Details") },
            { title: t("Press Contact") },
          ]}
        />

        <Formik
          innerRef={formikRef}
          initialValues={{
            ...order,
            FILES: null,
          }}
          validationSchema={CustomizePressReleaseOrderSchema}
          onSubmit={handleSubmit}
        >
          {({ values, errors, isSubmitting, setFieldValue }) => (
            <Form>
              <div className={clsx({ hidden: step != 1 })}>
                <NormalField name="LINK_TARGET" label={t("Link target")} />
                <NormalField name="ANCHOR_TEXT" label={t("Anchor text")} />
                <NormalField
                  isSelect
                  setFieldValue={setFieldValue}
                  name="LANGUAGE"
                  label={t("Language")}
                  options={PR_LANGUAGE}
                />
                <NormalField
                  isSelect
                  setFieldValue={setFieldValue}
                  name="TOPIC"
                  label={t("Industry/Category")}
                  options={PR_TOPICS}
                />
                <NormalField
                  isSelect
                  setFieldValue={setFieldValue}
                  name="TYPE"
                  label={t("PR Type")}
                  options={PR_TYPES}
                />
                <NormalField name="TITLE" label={t("Detailed Topic")} />
                <NormalField
                  name="YOUTUBE_VIDEO"
                  isRequired={false}
                  label={t("YouTube Video Link (optional)")}
                />
                <NormalField
                  isTextarea
                  name="NOTES"
                  isRequired={false}
                  label={t("Notes") + " (optional)"}
                />

                <div className="mt-5">
                  <div className="mb-1.5 block">
                    <label
                      htmlFor="FILES"
                      className="text-14 leading-20 text-gray-700 font-medium"
                    >
                      {t("Image")}*
                    </label>
                  </div>
                  <CustomDragger
                    {...UploadInputProps((v) => setFieldValue("FILES", v))}
                    name="FILES"
                    multiple={false}
                    className="py-[16px] px-[24px] min-h-[125px] flex flex-col justify-center items-center border border-gray-200 rounded-lg"
                  >
                    <>
                      <div className="text-14 text-content">
                        <span className="text-primary font-medium">
                          {t("Select Image")}
                        </span>{" "}
                        {t("or drop here")}
                      </div>
                      <div className="text-14 text-content">
                        WEBP, JPG or PNG
                      </div>
                    </>
                  </CustomDragger>
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{t(m)}</div>
                    )}
                    name="FILES"
                    component="div"
                    className="text-14 p-1 text-red-500"
                  />
                </div>
              </div>
              <div className={clsx({ hidden: step != 2 })}>
                <NormalField name="COMPANY_NAME" label={t("Company")} />
                <div className="grid grid-cols-2 gap-5">
                  <NormalField name="COMPANY_FNAME" label={t("First name")} />
                  <NormalField name="COMPANY_LNAME" label={t("Last name")} />
                </div>
                <NormalField name="COMPANY_ADDRESS" label={t("Address")} />
                <div className="mt-5">
                  <div className="mb-1.5 block">
                    <label
                      htmlFor="COMPANY_COUNTRY"
                      className="text-14 text-gray-700 font-semibold"
                    >
                      {t("Country")}*
                    </label>
                  </div>
                  <Field
                    showSearch
                    bordered={false}
                    optionFilterProp="children"
                    filterOption={(input: string, option: any) => {
                      return (option?.value ?? "")
                        .toLowerCase()
                        .includes(input.toLowerCase());
                    }}
                    as={InputSelect}
                    id="COMPANY_COUNTRY"
                    type="text"
                    name="COMPANY_COUNTRY"
                    placeholder={t("Country")}
                    className="w-full max-w-full rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
                    onChange={(val: any) => {
                      setFieldValue("COMPANY_COUNTRY", val);
                    }}
                  >
                    <Select.Option value="">
                      {t("Choose country")}
                    </Select.Option>
                    {Countries.map((c, i) => (
                      <Select.Option key={i} value={c.country_name}>
                        {c.country_name}
                      </Select.Option>
                    ))}
                  </Field>
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{t(m)}</div>
                    )}
                    name="COMPANY_COUNTRY"
                    component="div"
                    className="text-14 p-1 text-red-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-5">
                  <NormalField name="COMPANY_CITY" label={t("City")} />
                  <NormalField
                    name="COMPANY_POSTAL_CODE"
                    label={t("Postal code")}
                  />
                </div>
                <NormalField name="COMPANY_EMAIL" label={t("Email")} />
                <NormalField name="COMPANY_WEBSITE" label={t("Website")} />
                <NormalField
                  isTextarea
                  name="COMPANY_DESCRIPTION"
                  label={t("Company Description")}
                />
              </div>
              <div className={clsx({ hidden: step != 3 })}>
                <Checkbox
                  className="mt-3"
                  checked={sameAsCompany}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFieldValue("PC_COMPANY", values.COMPANY_NAME);
                      setFieldValue("PC_FNAME", values.COMPANY_FNAME);
                      setFieldValue("PC_LNAME", values.COMPANY_LNAME);
                      setFieldValue("PC_ADDRESS", values.COMPANY_ADDRESS);
                      setFieldValue("PC_CITY", values.COMPANY_CITY);
                      setFieldValue("PC_COUNTRY", values.COMPANY_COUNTRY);
                      setFieldValue(
                        "PC_POSTAL_CODE",
                        values.COMPANY_POSTAL_CODE
                      );
                      setFieldValue("PC_EMAIL", values.COMPANY_EMAIL);
                    }
                    setSameAsCompany(e.target.checked);
                  }}
                >
                  {t("Same as Company")}
                </Checkbox>

                <NormalField
                  disabled={sameAsCompany}
                  name="PC_COMPANY"
                  label={t("Company")}
                />
                <div className="grid grid-cols-2 gap-5">
                  <NormalField
                    disabled={sameAsCompany}
                    name="PC_FNAME"
                    label={t("First Name")}
                  />
                  <NormalField
                    disabled={sameAsCompany}
                    name="PC_LNAME"
                    label={t("Last Name")}
                  />
                </div>
                <NormalField
                  disabled={sameAsCompany}
                  name="PC_ADDRESS"
                  label={t("Address")}
                />
                <div className="mt-5">
                  <div className="mb-1.5 block">
                    <label
                      htmlFor="PC_COUNTRY"
                      className="text-14 text-gray-700 font-semibold"
                    >
                      {t("Country")}*
                    </label>
                  </div>
                  <Field
                    showSearch
                    bordered={false}
                    optionFilterProp="children"
                    filterOption={(input: string, option: any) => {
                      return (option?.value ?? "")
                        .toLowerCase()
                        .includes(input.toLowerCase());
                    }}
                    as={InputSelect}
                    id="PC_COUNTRY"
                    type="text"
                    disabled={sameAsCompany}
                    name="PC_COUNTRY"
                    placeholder={t("Country")}
                    className="w-full max-w-full rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
                    onChange={(val: any) => {
                      setFieldValue("PC_COUNTRY", val);
                    }}
                  >
                    <Select.Option value="">
                      {t("Choose country")}
                    </Select.Option>
                    {Countries.map((c, i) => (
                      <Select.Option key={i} value={c.country_name}>
                        {c.country_name}
                      </Select.Option>
                    ))}
                  </Field>
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{t(m)}</div>
                    )}
                    name="PC_COUNTRY"
                    component="div"
                    className="text-14 p-1 text-red-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-5">
                  <NormalField
                    disabled={sameAsCompany}
                    name="PC_CITY"
                    label={t("City")}
                  />
                  <NormalField
                    disabled={sameAsCompany}
                    name="PC_POSTAL_CODE"
                    label={t("Postal Code")}
                  />
                </div>
                <NormalField
                  disabled={sameAsCompany}
                  name="PC_EMAIL"
                  label={t("Email")}
                />
              </div>

              <div className="mt-5 w-full grid grid-cols-2 gap-3">
                {step == 1 ? (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={props.onClose}
                    className="text-[15px] w-full min-h-[40px] h-[40px] flex-1 bg-secondary text-[#667085] font-normal rounded-md hover:opacity-70"
                  >
                    {t("Cancel")}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setStep((step) => step - 1)}
                    className="text-[15px] w-full min-h-[40px] h-[40px] flex-1 bg-secondary text-[#667085] font-normal rounded-md hover:opacity-70"
                  >
                    {t("Back")}
                  </button>
                )}

                {step == 3 ? (
                  <FormButton
                    type="submit"
                    className="text-[15px] w-full min-h-[40px] h-[40px] flex-1 bg-[#4BC34B] font-semibold rounded-md text-white hover:opacity-70"
                    loading={isSubmitting}
                  >
                    {t("Send now!")}
                  </FormButton>
                ) : (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleNext}
                    className="text-[15px] w-full min-h-[40px] h-[40px] flex-1 bg-primary text-white font-normal rounded-md hover:opacity-70"
                  >
                    {t("Next")}
                  </button>
                )}
              </div>
            </Form>
          )}
        </Formik>
      </article>
    </DrawerModal>
  );
}

const NormalField = ({
  name,
  label,
  isTextarea = false,
  isSelect = false,
  className = null,
  disabled = false,
  isRequired = true,
  options,
  setFieldValue,
}: any) => {
  const { t } = useTranslation("global");

  if (isSelect && options?.length) {
    return (
      <div className="mt-5">
        <div className="mb-1.5 block">
          <label htmlFor={name} className="text-14 text-gray-700 font-medium">
            {t(label)}
            {isRequired ? "*" : ""}
          </label>
        </div>
        <Field
          showSearch
          bordered={false}
          optionFilterProp="children"
          as={InputSelect}
          id={name}
          type="text"
          name={name}
          placeholder={t(label)}
          className="w-full max-w-full rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
          onChange={(val: any) => {
            setFieldValue(name, val);
          }}
        >
          <Select.Option value="">{t("Choose")}</Select.Option>
          {options.map((c: any, i: any) => (
            <Select.Option key={i} value={c}>
              {c}
            </Select.Option>
          ))}
        </Field>
        <ErrorMessage
          render={(m) => <div className="text-14 p-1 text-red-500">{t(m)}</div>}
          name={name}
          component="div"
          className="text-14 p-1 text-red-500"
        />
      </div>
    );
  }

  return (
    <div className={className ?? "mt-5"}>
      <div className="mb-1.5 block">
        <label
          htmlFor={name}
          className="text-14 leading-20 text-gray-700 font-medium"
        >
          {t(label)}
          {isRequired ? "*" : ""}
        </label>
      </div>
      {isTextarea ? (
        <Field
          as="textarea"
          rows={3}
          id={name}
          name={name}
          placeholder={label}
          disabled={disabled}
          className="min-h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
        />
      ) : (
        <Field
          type="text"
          id={name}
          name={name}
          placeholder={label}
          disabled={disabled}
          className="h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
        />
      )}
      <ErrorMessage
        render={(m) => <div className="text-14 p-1 text-red-500">{t(m)}</div>}
        name={name}
        component="div"
        className="text-14 p-1 text-red-500"
      />
    </div>
  );
};

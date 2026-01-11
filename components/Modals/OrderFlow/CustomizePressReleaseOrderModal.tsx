import { OrdersColorfulIcon, XIcon } from "@/components/Icons";
import Axios from "@/utils/axios";
import supabase from "@/utils/supabase";
import { ModalProps } from "antd";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import FormButton from "../../Customized/FormButton";

import InputSelect from "@/components/Customized/InputSelect";
import { Countries } from "@/data/countries";
import { CustomizePressReleaseOrderSchema } from "@/schema/order";
import { IPressReleaseOrder } from "@/types/press-release";
import { Checkbox, Select, Steps, Upload, UploadFile, UploadProps } from "antd";
import { cn } from "@/utils/cn";
import styled from "styled-components";
import DrawerModal from "../Others/DrawerModal";
import { PR_LANGUAGE, PR_TOPICS, PR_TYPES } from "@/data/press-release";
import { extractKeys } from "@/utils/functions";
import { useMessage } from "@/hooks/useMessage";
const { Dragger } = Upload;

const safeTranslate = (t: any, keyOrMessage: unknown) => {
  if (keyOrMessage == null) return "";
  const text = String(keyOrMessage);
  try {
    return t(text);
  } catch {
    return text;
  }
};

const CustomDragger = styled(Dragger)`
  & .ant-upload {
    border: none !important;
    background: none !important;
  }
`;

const EMPTY_VALUES = {
  LINK_TARGET: "",
  ANCHOR_TEXT: "",
  LANGUAGE: "",
  TOPIC: "",
  TYPE: "",
  TITLE: "",
  YOUTUBE_VIDEO: "",
  NOTES: "",
  FILES: null,

  COMPANY_NAME: "",
  COMPANY_FNAME: "",
  COMPANY_LNAME: "",
  COMPANY_ADDRESS: "",
  COMPANY_COUNTRY: "",
  COMPANY_CITY: "",
  COMPANY_POSTAL_CODE: "",
  COMPANY_EMAIL: "",
  COMPANY_WEBSITE: "",
  COMPANY_DESCRIPTION: "",

  PC_COMPANY: "",
  PC_FNAME: "",
  PC_LNAME: "",
  PC_ADDRESS: "",
  PC_CITY: "",
  PC_COUNTRY: "",
  PC_POSTAL_CODE: "",
  PC_EMAIL: "",
};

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
  const message = useMessage();
  const t = useTranslations("CustomizePressReleaseOrder");
  const tt = (v: unknown) => safeTranslate(t, v);
  const locale = useLocale();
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
            message.error(`${t("uploadFailed")}`);
            break;
          }

          let publicUrl = supabase.storage
            .from("orders")
            .getPublicUrl(data.path);

          publicUrls.push(publicUrl.data.publicUrl);
        }
      }

      message.success(`${t("filesUploaded")}`);
    }

    return publicUrls;
  };

  const handleSubmit = async (
    { A_DDITIONAL_INFORMATION, FILES, UPLOAD_FILE, dial_code, ...values }: any,
    { resetForm }: any
  ) => {
    let _FILES = await handleUploadFiles();

    let dataToSend: IPressReleaseOrder = {
      lang: locale,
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
      return message.error(t("somethingWrong"));
    } else {
      resetForm();
      onCustomizeComplete(respOrder);
      message.success(`${t("orderCustomized")}`);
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
    <DrawerModal open={props.open} onClose={props.onCancel as any}>
      <article className="relative flex h-full w-full max-w-[695px] flex-col overflow-y-auto rounded-md bg-white px-10 py-8 pb-10">
        <header className="flex items-center">
          <OrdersColorfulIcon className="h-[40px] w-[40px]" />

          <div className="text-content ml-5 flex-1 font-semibold">
            <div className="text-20 leading-[30px]">{t("title")}</div>
          </div>

          <button
            onClick={props.onCancel}
            className="text-content text-16 bg-secondary flex h-[32px] w-[32px] items-center justify-center rounded-md font-medium hover:opacity-70"
          >
            <XIcon className="text-primary h-[16px] w-[16px]" />
          </button>
        </header>

        <hr className="border-outline-2 mt-6 h-[1px]" />

        <Steps
          current={step - 1}
          onChange={(_step) => {
            setStep(_step + 1);
          }}
          className="mt-8! mb-4!"
          items={[
            { title: t("information") },
            { title: t("companyDetails") },
            { title: t("pressContact") },
          ]}
        />

        <Formik
          innerRef={formikRef}
          initialValues={{
            ...EMPTY_VALUES,
            // ...order,
            FILES: null,
          }}
          validationSchema={CustomizePressReleaseOrderSchema}
          onSubmit={handleSubmit}
        >
          {({ values, errors, isSubmitting, setFieldValue }) => (
            <Form>
              <div className={cn({ hidden: step != 1 })}>
                <NormalField name="LINK_TARGET" label="linkTarget" />
                <NormalField name="ANCHOR_TEXT" label="anchorText" />
                <NormalField
                  isSelect
                  setFieldValue={setFieldValue}
                  name="LANGUAGE"
                  label="language"
                  options={PR_LANGUAGE}
                />
                <NormalField
                  isSelect
                  setFieldValue={setFieldValue}
                  name="TOPIC"
                  label="Industry/Category"
                  options={PR_TOPICS}
                />
                <NormalField
                  isSelect
                  setFieldValue={setFieldValue}
                  name="TYPE"
                  label="prType"
                  options={PR_TYPES}
                />
                <NormalField name="TITLE" label="Detailed Topic" />
                <NormalField
                  name="YOUTUBE_VIDEO"
                  isRequired={false}
                  label="youtubeVideoLink"
                />
                <NormalField
                  isTextarea
                  name="NOTES"
                  isRequired={false}
                  label="Notes (optional)"
                />

                <div className="mt-5">
                  <div className="mb-1.5 block">
                    <label
                      htmlFor="FILES"
                      className="text-14 leading-20 font-medium text-gray-700"
                    >
                      {t("Image")}*
                    </label>
                  </div>
                  <CustomDragger
                    {...UploadInputProps((v) => setFieldValue("FILES", v))}
                    name="FILES"
                    multiple={false}
                    className="flex min-h-[125px] flex-col items-center justify-center rounded-lg border border-gray-200 px-[24px] py-[16px]"
                  >
                    <>
                      <div className="text-14 text-content">
                        <span className="text-primary font-medium">
                          {t("selectImage")}
                        </span>{" "}
                        {t("orDropHere")}
                      </div>
                      <div className="text-14 text-content">
                        WEBP, JPG or PNG
                      </div>
                    </>
                  </CustomDragger>
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{tt(m)}</div>
                    )}
                    name="FILES"
                    component="div"
                    className="text-14 p-1 text-red-500"
                  />
                </div>
              </div>
              <div className={cn({ hidden: step != 2 })}>
                <NormalField name="COMPANY_NAME" label="Company" />
                <div className="grid grid-cols-2 gap-5">
                  <NormalField name="COMPANY_FNAME" label="First Name" />
                  <NormalField name="COMPANY_LNAME" label="Last Name" />
                </div>
                <NormalField name="COMPANY_ADDRESS" label="Address" />
                <div className="mt-5">
                  <div className="mb-1.5 block">
                    <label
                      htmlFor="COMPANY_COUNTRY"
                      className="text-14 font-semibold text-gray-700"
                    >
                      {t("country")}*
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
                    placeholder={t("country")}
                    className="text-14 w-full max-w-full rounded-lg border-gray-300 pl-4 shadow-none focus:border-gray-500"
                    onChange={(val: any) => {
                      setFieldValue("COMPANY_COUNTRY", val);
                    }}
                  >
                    <Select.Option value="">{t("chooseCountry")}</Select.Option>
                    {Countries.map((c, i) => (
                      <Select.Option key={i} value={c.country_name}>
                        {c.country_name}
                      </Select.Option>
                    ))}
                  </Field>
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{tt(m)}</div>
                    )}
                    name="COMPANY_COUNTRY"
                    component="div"
                    className="text-14 p-1 text-red-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-5">
                  <NormalField name="COMPANY_CITY" label="city" />
                  <NormalField name="COMPANY_POSTAL_CODE" label="postalCode" />
                </div>
                <NormalField name="COMPANY_EMAIL" label="email" />
                <NormalField name="COMPANY_WEBSITE" label="website" />
                <NormalField
                  isTextarea
                  name="COMPANY_DESCRIPTION"
                  label="companyDescription"
                />
              </div>
              <div className={cn({ hidden: step != 3 })}>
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
                  {t("sameAsCompany")}
                </Checkbox>

                <NormalField
                  disabled={sameAsCompany}
                  name="PC_COMPANY"
                  label="company"
                />
                <div className="grid grid-cols-2 gap-5">
                  <NormalField
                    disabled={sameAsCompany}
                    name="PC_FNAME"
                    label="firstNameCapital"
                  />
                  <NormalField
                    disabled={sameAsCompany}
                    name="PC_LNAME"
                    label="lastNameCapital"
                  />
                </div>
                <NormalField
                  disabled={sameAsCompany}
                  name="PC_ADDRESS"
                  label="address"
                />
                <div className="mt-5">
                  <div className="mb-1.5 block">
                    <label
                      htmlFor="PC_COUNTRY"
                      className="text-14 font-semibold text-gray-700"
                    >
                      {t("country")}*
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
                    placeholder={t("country")}
                    className="text-14 w-full max-w-full rounded-lg border-gray-300 pl-4 shadow-none focus:border-gray-500"
                    onChange={(val: any) => {
                      setFieldValue("PC_COUNTRY", val);
                    }}
                  >
                    <Select.Option value="">{t("chooseCountry")}</Select.Option>
                    {Countries.map((c, i) => (
                      <Select.Option key={i} value={c.country_name}>
                        {c.country_name}
                      </Select.Option>
                    ))}
                  </Field>
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{tt(m)}</div>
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
                    label="city"
                  />
                  <NormalField
                    disabled={sameAsCompany}
                    name="PC_POSTAL_CODE"
                    label="postalCodeCapital"
                  />
                </div>
                <NormalField
                  disabled={sameAsCompany}
                  name="PC_EMAIL"
                  label="email"
                />
              </div>

              <div className="mt-5 grid w-full grid-cols-2 gap-3">
                {step == 1 ? (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={props.onCancel}
                    className="bg-secondary h-[40px] min-h-[40px] w-full flex-1 rounded-md text-[15px] font-normal text-[#667085] hover:opacity-70"
                  >
                    {t("cancel")}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setStep((step) => step - 1)}
                    className="bg-secondary h-[40px] min-h-[40px] w-full flex-1 rounded-md text-[15px] font-normal text-[#667085] hover:opacity-70"
                  >
                    {t("back")}
                  </button>
                )}

                {step == 3 ? (
                  <FormButton
                    type="submit"
                    className="h-[40px] min-h-[40px] w-full flex-1 rounded-md bg-[#4BC34B] text-[15px] font-semibold text-white hover:opacity-70"
                    loading={isSubmitting}
                  >
                    {t("sendNow")}
                  </FormButton>
                ) : (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleNext}
                    className="bg-primary h-[40px] min-h-[40px] w-full flex-1 rounded-md text-[15px] font-normal text-white hover:opacity-70"
                  >
                    {t("next")}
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
  const t = useTranslations("CustomizePressReleaseOrder");
  const tt = (v: unknown) => safeTranslate(t, v);

  if (isSelect && options?.length) {
    return (
      <div className="mt-5">
        <div className="mb-1.5 block">
          <label htmlFor={name} className="text-14 font-medium text-gray-700">
            {tt(label)}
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
          placeholder={tt(label)}
          className="text-14 w-full max-w-full rounded-lg border-gray-300 pl-4 shadow-none focus:border-gray-500"
          onChange={(val: any) => {
            setFieldValue(name, val);
          }}
        >
          <Select.Option value="">{t("choose")}</Select.Option>
          {options.map((c: any, i: any) => (
            <Select.Option key={i} value={c}>
              {c}
            </Select.Option>
          ))}
        </Field>
        <ErrorMessage
          render={(m) => (
            <div className="text-14 p-1 text-red-500">{tt(m)}</div>
          )}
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
          className="text-14 leading-20 font-medium text-gray-700"
        >
          {tt(label)}
          {isRequired ? "*" : ""}
        </label>
      </div>
      {isTextarea ? (
        <Field
          as="textarea"
          rows={3}
          id={name}
          name={name}
          placeholder={tt(label)}
          disabled={disabled}
          className="border-outline-2 min-h-[44px] w-full rounded-lg border px-[14px] text-[15px] text-gray-500 focus:border-gray-500"
        />
      ) : (
        <Field
          type="text"
          id={name}
          name={name}
          placeholder={tt(label)}
          disabled={disabled}
          className="border-outline-2 h-[44px] w-full rounded-lg border px-[14px] text-[15px] text-gray-500 focus:border-gray-500"
        />
      )}
      <ErrorMessage
        render={(m) => <div className="text-14 p-1 text-red-500">{tt(m)}</div>}
        name={name}
        component="div"
        className="text-14 p-1 text-red-500"
      />
    </div>
  );
};

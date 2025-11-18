import { PersonalInformationSchema } from "@/schema/auth";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

import clsx from "clsx";
import FormButton from "../../Customized/FormButton";

import { StarsIcon } from "@/components/Icons";
import { Countries } from "@/data/countries";
import Axios from "@/utils/axios";
import { CheckCircleIcon, XCircleIcon } from "@heroicons/react/24/outline";
import { Input, Select, Space, message } from "antd";
// import { Spinner } from "flowbite-react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import {useTranslations } from "next-intl";
import InputSelect from "../../Customized/InputSelect";
import styled from "styled-components";
const { Option } = Select;

const CustomPhoneInput = styled(Input)`
  input#phone {
    border-radius: 0px 8px 8px 0px !important;
    border-color: #d1d5db !important;
  }
  input#phone:hover {
    border-color: #6b7280 !important;
  }
  .ant-input-group-addon {
    background-color: transparent !important;
    border-color: #d1d5db !important;
  }
  .ant-select-selection-search-input {
    height: 30px !important;
    border-color: #d1d5db !important; /* Add this line */
    font-size: 14px !important;
  }
  .ant-select-selection-search-input:focus {
    box-shadow: none !important;
  }
`;

export default function PersonalInformation() {
  const  t  = useTranslations("global");
  const router = useRouter();
  const [vatId, setVatId] = useState("");
  const [vatIdChecking, setVatIdChecking] = useState(false);
  const [vatIdValid, setVatIdValid] = useState(false);

  const SaveCustomer = async (values: any) => {
    let res = await Axios.post("/api/auth/set-information", {
      ...values,
    }).then((res) => res.data);

    if (!!res.error) {
      console.log(res.error);
      message.error(`${t(res.error.message)}`);
    }

    router.push("/choose-industry");
  };

  const handleSubmit = async (
    { A_DDRESS, phone, dial_code, ...values }: any,
    { resetForm }: any
  ) => {
    let formattedPhone = null;

    if (phone.trim().length) {
      // Remove any leading '+' or spaces from the phone number for comparison
      let cleanedPhone = phone.replace(/^\+/, "").trim();

      // Check if the entered phone number starts with the selected dial code
      if (cleanedPhone.startsWith(dial_code.replace("+", ""))) {
        // Remove the duplicate country code
        cleanedPhone = cleanedPhone.substring(dial_code.length - 1).trim();
      }

      // Reformat the phone number
      formattedPhone = `${dial_code} ${cleanedPhone}`;
    }
    await SaveCustomer({
      ...values,
      ADDRESS: A_DDRESS,
      PHONE: formattedPhone,
    });
  };

  const validateVatId = async () => {
    let res = await Axios.post("/api/general/validate-vat", {
      VAT_ID: vatId,
    });

    if (res.data?.success) {
      setVatIdValid(res.data?.data?.valid);
    }

    setVatIdChecking(false);
  };

  useEffect(() => {
    if (vatIdChecking) {
      validateVatId();
    }
  }, [vatIdChecking]);

  useEffect(() => {
    if (vatId?.length >= 8 && vatId?.length <= 13 && !vatIdChecking) {
      setTimeout(() => {
        setVatIdChecking(true);
      }, 2000);
    }
  }, [vatId]);

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="h-[56px] w-[56px] bg-secondary rounded-lg flex items-center justify-center">
        <StarsIcon className="h-[28px] w-[28px]" />
      </div>

      <div className="text-center mt-8 text-[30px] leading-[38px] font-semibold text-content">
        {t("Personal information")}
      </div>
      <div className="text-center mt-3 mb-8 text-16 leading-24 text-content">
        {t("Please complete company details")}
      </div>
      <Formik
        initialValues={{
          FNAME: "",
          LNAME: "",
          COMPANY: "",
          phone: "",
          VAT_ID: "",
          COUNTRY: "",
          A_DDRESS: "",
          CITY: "",
          POSTAL_CODE: "",
          dial_code: "+49",
        }}
        validationSchema={PersonalInformationSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, setFieldValue, values, handleBlur, errors }) => (
          <Form>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
              <div>
                <div className="mb-1.5 block">
                  <label
                    htmlFor="FNAME"
                    className="text-14 text-gray-700 font-semibold"
                  >
                    {t("First name")}*
                  </label>
                </div>
                <Field
                  id="FNAME"
                  type="text"
                  name="FNAME"
                  placeholder={t("First name")}
                  className="w-[315px] rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
                />
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{t(m)}</div>
                  )}
                  name="FNAME"
                  component="div"
                  className="text-14 p-1 text-red-500"
                />
              </div>

              <div>
                <div className="mb-1.5 block">
                  <label
                    htmlFor="LNAME"
                    className="text-14 text-gray-700 font-semibold"
                  >
                    {t("Last name")}*
                  </label>
                </div>
                <Field
                  id="LNAME"
                  type="text"
                  name="LNAME"
                  placeholder={t("Last name")}
                  className="w-[315px] rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
                />
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{t(m)}</div>
                  )}
                  name="LNAME"
                  component="div"
                  className="text-14 p-1 text-red-500"
                />
              </div>

              <div>
                <div className="mb-1.5 block">
                  <label
                    htmlFor="COMPANY"
                    className="text-14 text-gray-700 font-semibold"
                  >
                    {t("Company")}*
                  </label>
                </div>
                <Field
                  id="COMPANY"
                  type="text"
                  name="COMPANY"
                  placeholder={t("Company")}
                  className="w-[315px] rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
                />
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{t(m)}</div>
                  )}
                  name="COMPANY"
                  component="div"
                  className="text-14 p-1 text-red-500"
                />
              </div>

              <div>
                <div className="mb-1.5 block">
                  <label
                    htmlFor="COUNTRY"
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
                    return (option?.value ? `${t(option?.value)}` : "")
                      .toLowerCase()
                      .includes(input.toLowerCase());
                  }}
                  as={InputSelect}
                  id="COUNTRY"
                  type="text"
                  name="COUNTRY"
                  placeholder={t("Country")}
                  className="w-[315px] rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
                  onChange={(val: any) => {
                    setFieldValue("COUNTRY", val);
                    const countryObj = Countries.find(
                      (c) => c.country_name === val
                    );
                    if (countryObj?.dial_code) {
                      setFieldValue("dial_code", countryObj.dial_code);
                    }
                  }}
                >
                  <Select.Option value="">{t("Choose country")}</Select.Option>
                  {Countries.map((c, i) => (
                    <Select.Option key={i} value={c.country_name}>
                      {t(c.country_name)}
                    </Select.Option>
                  ))}
                </Field>
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{t(m)}</div>
                  )}
                  name="COUNTRY"
                  component="div"
                  className="text-14 p-1 text-red-500"
                />
              </div>

              <div>
                <div className="mb-1.5 block">
                  <label
                    htmlFor="phone"
                    className="text-14 text-gray-700 font-semibold"
                  >
                    {t("Phone")}*
                  </label>
                </div>
                <CustomPhoneInput
                  id="phone"
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  placeholder={t("Phone")}
                  onChange={(e: any) => {
                    setFieldValue("phone", e.target.value);
                  }}
                  addonBefore={
                    <Select
                      showSearch
                      value={values.dial_code}
                      id="dial_code"
                      className="w-[80px]"
                      onChange={(val: any) => {
                        setFieldValue("dial_code", val);
                      }}
                    >
                      {Countries.map(
                        (c, i) =>
                          c.dial_code && (
                            <Option key={i} value={c.dial_code}>
                              {c.dial_code}
                            </Option>
                          )
                      )}
                    </Select>
                  }
                />

                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{t(m)}</div>
                  )}
                  name="phone"
                  component="div"
                  className="text-14 p-1 text-red-500"
                />
              </div>

              <div className="relative">
                <div className="mb-1.5 block">
                  <label
                    htmlFor="VAT_ID"
                    className="text-14 text-gray-700 font-semibold"
                  >
                    {t("VAT ID")}
                  </label>
                </div>

                <div
                  className={clsx(
                    "w-[315px] rounded-lg pl-4 pr-3 text-14 border border-gray-300 focus:border-gray-500 shadow-none flex items-center justify-between",
                    {
                      "opacity-70": vatIdChecking,
                    }
                  )}
                >
                  <Field
                    id="VAT_ID"
                    type="text"
                    name="VAT_ID"
                    placeholder={t("VAT ID")}
                    disabled={vatIdChecking}
                    onBlur={(e: any) => {
                      handleBlur(e);
                      validateVatId();
                    }}
                    className={
                      "pl-0 text-14 border-none focus:border-none border-transparent focus:border-transparent focus:ring-0 shadow-none"
                    }
                    onChange={(e: any) => {
                      // if (e.target.value?.trim()?.length > 11) return;

                      setFieldValue("VAT_ID", e.target.value?.trim());
                      setVatId(e.target.value?.trim());
                    }}
                  />
                  <div className="">
                    {vatIdChecking ? (
                      " " // <Spinner size="sm" />
                    ) : vatId?.length >= 8 ? (
                      vatIdValid ? (
                        <CheckCircleIcon className="h-5 w-5 text-[#4BC34B]" />
                      ) : (
                        <XCircleIcon className="h-5 w-5 text-[#C34B4B]" />
                      )
                    ) : (
                      <></>
                    )}
                  </div>
                </div>

                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{t(m)}</div>
                  )}
                  name="VAT_ID"
                  component="div"
                  className="text-14 p-1 text-red-500"
                />
                {vatId?.length >= 8 &&
                  vatId?.length <= 13 &&
                  !vatIdChecking &&
                  !vatIdValid && (
                    <div className="text-14 p-1 text-red-500">
                      {t("Please enter a valid VAT Address")}
                    </div>
                  )}
              </div>

              <div>
                <div className="mb-1.5 block">
                  <label
                    htmlFor="A_DDRESS"
                    className="text-14 text-gray-700 font-semibold"
                  >
                    {t("Street and number")}
                  </label>
                </div>
                <Field
                  id="A_DDRESS"
                  type="text"
                  name="A_DDRESS"
                  placeholder={t("Street and number")}
                  className="w-[315px] rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
                />
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{t(m)}</div>
                  )}
                  name="A_DDRESS"
                  component="div"
                  className="text-14 p-1 text-red-500"
                />
              </div>

              <div>
                <div className="mb-1.5 block">
                  <label
                    htmlFor="CITY"
                    className="text-14 text-gray-700 font-semibold"
                  >
                    {t("City")}*
                  </label>
                </div>
                <Field
                  id="CITY"
                  type="text"
                  name="CITY"
                  placeholder={t("City")}
                  className="w-[315px] rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
                />
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{t(m)}</div>
                  )}
                  name="CITY"
                  component="div"
                  className="text-14 p-1 text-red-500"
                />
              </div>

              <div>
                <div className="mb-1.5 block">
                  <label
                    htmlFor="POSTAL_CODE"
                    className="text-14 text-gray-700 font-semibold"
                  >
                    {t("Postal code")}*
                  </label>
                </div>
                <Field
                  id="POSTAL_CODE"
                  type="text"
                  name="POSTAL_CODE"
                  placeholder={t("Postal code")}
                  className="w-[315px] rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
                />
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{t(m)}</div>
                  )}
                  name="POSTAL_CODE"
                  component="div"
                  className="text-14 p-1 text-red-500"
                />
              </div>
            </div>

            <div className="col-span-2 flex justify-center">
              <FormButton
                loading={isSubmitting}
                type="submit"
                className={clsx(
                  "w-[315px] mt-8 text-14 h-[40px] font-semibold rounded-lg flex justify-center items-center bg-primary text-white"
                )}
              >
                {t("Continue")}
              </FormButton>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
}

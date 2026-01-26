"use client";
import { useEffect, useState } from "react";

import Button from "@/components/Customized/Button";
import { useShared } from "@/context/SharedContext";
import {
  ChangeEmailSchema,
  ChangePasswordSchema,
  ChangePhoneSchema,
} from "@/schema/auth";
import { Countries } from "@/data/countries";
import Axios from "@/utils/axios";
import supabase from "@/utils/supabase";
import { Select, Space, Tabs } from "antd";
import { useTranslations } from "next-intl";
import { ErrorMessage, Field, Form, Formik } from "formik";
import styled from "styled-components";
import { useMessage } from "@/hooks/useMessage";

const { Option } = Select;

const CustomTabs = styled(Tabs)`
  width: 100%;

  & .ant-tabs-tab {
    font-size: 14px !important;
    font-weight: 500;
    color: #344054;
  }

  & .ant-tabs-ink-bar {
    background-color: #3466ca !important;
  }
`;

export default function Settings() {
  const t = useTranslations("settings");
  const tPersonal = useTranslations("PersonalInformation");
  const { customer, setCustomer } = useShared();

  const [loading, setLoading] = useState(true);
  const [initialData, setInitialData] = useState<any>({});
  const message = useMessage();

  const handleChangeEmailSubmit = async (values: any, { resetForm }: any) => {
    if (!!!customer) return;

    let auth = await supabase.auth.signInWithPassword({
      // @ts-ignore
      email: customer.EMAIL,
      password: values.password,
    });

    if (!!!auth.data.user) return message.error(`${t("INVALID_PASSWORD")}`);
    let { data, error } = await Axios.post("/api/settings/change-email", {
      ...values,
    }).then((res) => res.data);

    if (!!error) {
      console.log(error);
      return message.error(error.message);
    }

    setCustomer({ ...customer, EMAIL: values?.new_email });
    message.success(`${t("EMAIL_CHANGED")}`);
    resetForm();
  };

  const handleChangePasswordSubmit = async (
    values: any,
    { resetForm }: any
  ) => {
    if (!!!customer) return;

    let auth = await supabase.auth.signInWithPassword({
      email: customer.EMAIL,
      password: values.password,
    });

    if (!!!auth.data.user) return message.error(`${t("INVALID_PASSWORD")}`);
    let { error } = await Axios.post("/api/settings/change-password", {
      ...values,
    }).then((res) => res.data);

    if (!!error) {
      console.log(error);
      return message.error(error.message);
    }

    message.success(`${t("PASSWORD_CHANGED")}`);
    resetForm();
  };

  const handleChangePhoneSubmit = async (
    { phone, dial_code, password }: any,
    { resetForm }: any
  ) => {
    if (!customer) return;

    // re-auth like email/password change
    const auth = await supabase.auth.signInWithPassword({
      email: customer.EMAIL,
      password,
    });

    if (!auth.data.user) {
      return message.error(t("INVALID_PASSWORD"));
    }

    let formattedPhone = null;

    if (phone.trim().length) {
      let cleanedPhone = phone.replace(/^\+/, "").trim();

      if (cleanedPhone.startsWith(dial_code.replace("+", ""))) {
        cleanedPhone = cleanedPhone.substring(dial_code.length - 1).trim();
      }

      formattedPhone = `${dial_code} ${cleanedPhone}`;
    }

    const { error } = await Axios.post("/api/settings/change-phone", {
      PHONE: formattedPhone,
    }).then((res) => res.data);

    if (error) {
      return message.error(error.message);
    }

    // setCustomer({ ...customer, PHONE: formattedPhone });
    message.success(t("PHONE_CHANGED"));
    resetForm();
  };

  const handlePersonalDetailsSubmit = async (
    values: any,
    { resetForm }: any
  ) => {
    let { FNAME, LNAME, ADDRESS, POSTAL_CODE, CITY } = values;

    let res = await Axios.post("/api/settings/change-information", {
      FNAME,
      LNAME,
      ADDRESS,
      POSTAL_CODE,
      CITY,
    }).then((res) => res.data);

    if (!!res.error) {
      console.log(res.error);
      return message.error(`${t(res.error.message)}`);
    }

    message.success(`${t("PERSONAL_DETAILS_CHANGED")}`);
  };

  useEffect(() => {
    if (!!customer && loading) {
      setInitialData(customer);
      setLoading(false);
    }
  }, [customer, loading]);

  return (
    <div>
      <div className="bg-white rounded-[8px] w-full">
        <CustomTabs
          tabBarStyle={{ padding: "0 32px", height: 70 }}
          items={[
            {
              key: "1",
              label: t("Personal data"),
              forceRender: true,
              children: (
                <div className="px-[32px] pt-[8px] pb-[32px]">
                  <div className="text-18 font-medium text-content">
                    {t("Personal Information")}
                  </div>

                  {!!initialData?.ID && (
                    <Formik
                      initialValues={initialData}
                      onSubmit={handlePersonalDetailsSubmit}
                    >
                      {({ isSubmitting }) => (
                        <Form autoComplete="off">
                          <div className="my-5 flex items-center">
                            <div className="w-[340px] text-14 text-content">
                              {tPersonal("Company")}*
                            </div>
                            <Field
                              disabled
                              name="COMPANY"
                              className="w-[500px] h-[45px] text-14 pl-5 bg-secondary rounded-lg text-content"
                            />
                            <ErrorMessage
                              render={(m) => (
                                <div className="text-14 p-1 text-red-500">
                                  {t(m)}
                                </div>
                              )}
                              name="COMPANY"
                              component="div"
                              className="text-14 p-1 text-red-500"
                            />
                          </div>

                          <div className="my-5 flex items-center">
                            <div className="w-[340px] text-14 text-content">
                              {tPersonal("VAT ID")}
                            </div>
                            <Field
                              disabled
                              name="VAT_ID"
                              className="w-[500px] h-[45px] text-14 pl-5 bg-secondary rounded-lg text-content"
                            />
                            <ErrorMessage
                              render={(m) => (
                                <div className="text-14 p-1 text-red-500">
                                  {t(m)}
                                </div>
                              )}
                              name="VAT_ID"
                              component="div"
                              className="text-14 p-1 text-red-500"
                            />
                          </div>

                          <div className="my-5 flex items-center">
                            <div className="w-[340px] text-14 text-content">
                              {tPersonal("First name")}*
                            </div>
                            <Field
                              name="FNAME"
                              className="w-[500px] h-[45px] text-14 pl-5 border bg-transparent border-outline-2 rounded-lg"
                            />
                            <ErrorMessage
                              render={(m) => (
                                <div className="text-14 p-1 text-red-500">
                                  {t(m)}
                                </div>
                              )}
                              name="FNAME"
                              component="div"
                              className="text-14 p-1 text-red-500"
                            />
                          </div>

                          <div className="my-5 flex items-center">
                            <div className="w-[340px] text-14 text-content">
                              {tPersonal("Last name")}*
                            </div>
                            <Field
                              name="LNAME"
                              className="w-[500px] h-[45px] text-14 pl-5 border bg-transparent border-outline-2 rounded-lg"
                            />
                            <ErrorMessage
                              render={(m) => (
                                <div className="text-14 p-1 text-red-500">
                                  {t(m)}
                                </div>
                              )}
                              name="LNAME"
                              component="div"
                              className="text-14 p-1 text-red-500"
                            />
                          </div>

                          <div className="my-5 flex items-center">
                            <div className="w-[340px] text-14 text-content">
                              {t("Address")}*
                            </div>
                            <Field
                              name="ADDRESS"
                              className="w-[500px] h-[45px] text-14 pl-5 border bg-transparent border-outline-2 rounded-lg"
                            />
                            <ErrorMessage
                              render={(m) => (
                                <div className="text-14 p-1 text-red-500">
                                  {t(m)}
                                </div>
                              )}
                              name="ADDRESS"
                              component="div"
                              className="text-14 p-1 text-red-500"
                            />
                          </div>

                          <div className="my-5 flex items-center">
                            <div className="w-[340px] text-14 text-content">
                              {tPersonal("Postal code")}*
                            </div>
                            <Field
                              name="POSTAL_CODE"
                              className="w-[500px] h-[45px] text-14 pl-5 border bg-transparent border-outline-2 rounded-lg"
                            />
                            <ErrorMessage
                              render={(m) => (
                                <div className="text-14 p-1 text-red-500">
                                  {t(m)}
                                </div>
                              )}
                              name="POSTAL_CODE"
                              component="div"
                              className="text-14 p-1 text-red-500"
                            />
                          </div>

                          <div className="my-5 flex items-center">
                            <div className="w-[340px] text-14 text-content">
                              {tPersonal("City")}*
                            </div>
                            <Field
                              name="CITY"
                              className="w-[500px] h-[45px] text-14 pl-5 border bg-transparent border-outline-2 rounded-lg"
                            />
                            <ErrorMessage
                              render={(m) => (
                                <div className="text-14 p-1 text-red-500">
                                  {t(m)}
                                </div>
                              )}
                              name="CITY"
                              component="div"
                              className="text-14 p-1 text-red-500"
                            />
                          </div>

                          <div className="my-5 flex items-center">
                            <div className="w-[340px] text-14 text-content">
                              {tPersonal("Country")}*
                            </div>
                            <Field
                              disabled
                              name="COUNTRY"
                              className="w-[500px] h-[45px] text-14 pl-5 bg-secondary rounded-lg text-content"
                            />
                            <ErrorMessage
                              render={(m) => (
                                <div className="text-14 p-1 text-red-500">
                                  {t(m)}
                                </div>
                              )}
                              name="COUNTRY"
                              component="div"
                              className="text-14 p-1 text-red-500"
                            />
                          </div>

                          <Button
                            type="primary"
                            $color="#369F17"
                            loading={isSubmitting}
                            htmlType="submit"
                            className="mt-6 text-14 h-[40px] w-[200px] font-medium rounded-lg flex justify-center items-center bg-primary text-[#fff!important]"
                          >
                            {t("Save")}
                          </Button>
                        </Form>
                      )}
                    </Formik>
                  )}
                </div>
              ),
            },

            // ACCOUNT TAB
            {
              key: "2",
              label: t("Account"),
              children: (
                <div className="px-[32px] pt-[8px] pb-[32px]">
                  <div>
                    <div className="text-18 font-medium text-content">
                      {t("Change email address")}
                    </div>

                    <Formik
                      initialValues={{
                        new_email: "",
                        repeat_new_email: "",
                        password: "",
                      }}
                      validationSchema={ChangeEmailSchema}
                      onSubmit={handleChangeEmailSubmit}
                    >
                      {({ isSubmitting }) => (
                        <Form autoComplete="off">
                          <div className="my-5 flex items-center">
                            <div className="w-[340px] text-14 text-content">
                              {t("New e-mail address")}*
                            </div>
                            <Field
                              name="new_email"
                              placeholder={t("New e-mail address")}
                              className="w-[500px] h-[45px] text-14 pl-5 border bg-transparent border-outline-2 rounded-lg"
                            />
                            <ErrorMessage
                              render={(m) => (
                                <div className="text-14 p-1 text-red-500">
                                  {t(m)}
                                </div>
                              )}
                              name="new_email"
                              component="div"
                              className="text-14 p-1 text-red-500"
                            />
                          </div>

                          <div className="my-5 flex items-center">
                            <div className="w-[340px] text-14 text-content">
                              {t("Repeat new e-mail address")}*
                            </div>
                            <Field
                              name="repeat_new_email"
                              placeholder={t("Repeat new e-mail address")}
                              className="w-[500px] h-[45px] text-14 pl-5 border bg-transparent border-outline-2 rounded-lg"
                            />
                            <ErrorMessage
                              render={(m) => (
                                <div className="text-14 p-1 text-red-500">
                                  {t(m)}
                                </div>
                              )}
                              name="repeat_new_email"
                              component="div"
                              className="text-14 p-1 text-red-500"
                            />
                          </div>

                          <div className="my-5 flex items-center">
                            <div className="w-[340px] text-14 text-content">
                              {t("Password")}*
                            </div>
                            <Field
                              type="password"
                              name="password"
                              placeholder={t("Password")}
                              className="w-[500px] h-[45px] text-14 pl-5 border bg-transparent border-outline-2 rounded-lg"
                            />
                            <ErrorMessage
                              render={(m) => (
                                <div className="text-14 p-1 text-red-500">
                                  {t(m)}
                                </div>
                              )}
                              name="password"
                              component="div"
                              className="text-14 p-1 text-red-500"
                            />
                          </div>

                          <Button
                            type="primary"
                            $color="#369F17"
                            loading={isSubmitting}
                            htmlType="submit"
                            className="mt-6 text-14 h-[40px] w-[200px] font-medium rounded-lg flex justify-center items-center bg-primary text-[#fff!important]"
                          >
                            {t("Save")}
                          </Button>
                        </Form>
                      )}
                    </Formik>
                  </div>

                  <div className="mt-14">
                    <div className="text-18 font-medium text-content">
                      {t("Change password")}
                    </div>

                    <Formik
                      initialValues={{
                        password: "",
                        new_password: "",
                        repeat_new_password: "",
                      }}
                      validationSchema={ChangePasswordSchema}
                      onSubmit={handleChangePasswordSubmit}
                    >
                      {({ isSubmitting }) => (
                        <Form autoComplete="off">
                          <div className="my-5 flex items-center">
                            <div className="w-[340px] text-14 text-content">
                              {t("Current password")}*
                            </div>
                            <Field
                              type="password"
                              name="password"
                              placeholder={t("Current password")}
                              className="w-[500px] h-[45px] text-14 pl-5 border bg-transparent border-outline-2 rounded-lg"
                            />
                            <ErrorMessage
                              render={(m) => (
                                <div className="text-14 p-1 text-red-500">
                                  {t(m)}
                                </div>
                              )}
                              name="password"
                              component="div"
                              className="text-14 p-1 text-red-500"
                            />
                          </div>

                          <div className="my-5 flex items-center">
                            <div className="w-[340px] text-14 text-content">
                              {t("New password")}*
                            </div>
                            <Field
                              type="password"
                              name="new_password"
                              placeholder={t("New password")}
                              className="w-[500px] h-[45px] text-14 pl-5 border bg-transparent border-outline-2 rounded-lg"
                            />
                            <ErrorMessage
                              render={(m) => (
                                <div className="text-14 p-1 text-red-500">
                                  {t(m)}
                                </div>
                              )}
                              name="new_password"
                              component="div"
                              className="text-14 p-1 text-red-500"
                            />
                          </div>

                          <div className="my-5 flex items-center">
                            <div className="w-[340px] text-14 text-content">
                              {t("Confirm Password")}*
                            </div>
                            <Field
                              type="password"
                              name="repeat_new_password"
                              placeholder={t("Confirm Password")}
                              className="w-[500px] h-[45px] text-14 pl-5 border bg-transparent border-outline-2 rounded-lg"
                            />
                            <ErrorMessage
                              render={(m) => (
                                <div className="text-14 p-1 text-red-500">
                                  {t(m)}
                                </div>
                              )}
                              name="repeat_new_password"
                              component="div"
                              className="text-14 p-1 text-red-500"
                            />
                          </div>

                          <Button
                            type="primary"
                            $color="#369F17"
                            loading={isSubmitting}
                            htmlType="submit"
                            className="mt-6 text-14 h-[40px] w-[200px] font-medium rounded-lg flex justify-center items-center bg-primary text-[#fff!important]"
                          >
                            {t("Save")}
                          </Button>
                        </Form>
                      )}
                    </Formik>
                  </div>

                  <div className="mt-14">
                    <div className="text-18 font-medium text-content">
                      {t("Change phone number")}
                    </div>

                    <Formik
                      initialValues={{
                        dial_code: customer?.PHONE?.split(" ")?.[0] || "+49",
                        phone:
                          customer?.PHONE?.split(" ")?.slice(1)?.join(" ") ||
                          "",
                        password: "",
                      }}
                      validationSchema={ChangePhoneSchema}
                      onSubmit={handleChangePhoneSubmit}
                    >
                      {({ isSubmitting, values, setFieldValue }) => (
                        <Form autoComplete="off">
                          <div className="my-5 flex items-center">
                            <div className="w-[340px] text-14 text-content">
                              {t("Current phone number")}
                            </div>

                            <Space.Compact style={{ width: "500px" }}>
                              <Select
                                disabled
                                value={values.dial_code}
                                className="w-[90px] !h-[45px] opacity-70 cursor-not-allowed"
                              >
                                <Option value={values.dial_code}>
                                  {values.dial_code}
                                </Option>
                              </Select>

                              <Field
                                disabled
                                name="current_phone_display"
                                value={customer?.PHONE || t("Not set")}
                                placeholder={t("Not set")}
                                className="h-[45px] text-14 w-full border border-outline-2 rounded-r-lg pl-3 bg-secondary text-gray-600 cursor-not-allowed !rounded-l-none"
                              />
                            </Space.Compact>
                          </div>

                          <div className="my-5 flex items-center">
                            <div className="w-[340px] text-14 text-content">
                              {t("New phone number")}*
                            </div>

                            <Space.Compact style={{ width: "500px" }}>
                              <Select
                                showSearch
                                value={values.dial_code}
                                onChange={(val) =>
                                  setFieldValue("dial_code", val)
                                }
                                className="w-[90px] !h-[45px]"
                                placeholder="+"
                                optionFilterProp="children"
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

                              <Field
                                id="phone"
                                name="phone"
                                placeholder={t("New phone number")}
                                className="h-[45px] text-14 w-full border border-outline-2 rounded-r-lg pl-3 focus:outline-none focus:border-blue-500 !rounded-l-none"
                              />
                            </Space.Compact>

                            <ErrorMessage
                              name="phone"
                              render={(msg) => (
                                <div className="text-14 p-1 text-red-500 ml-3">
                                  {t(msg)}
                                </div>
                              )}
                            />
                          </div>

                          <div className="my-5 flex items-center">
                            <div className="w-[340px] text-14 text-content">
                              {t("Current password")}*
                            </div>
                            <Field
                              type="password"
                              name="password"
                              placeholder={t("Current password")}
                              className="w-[500px] h-[45px] text-14 pl-5 border bg-transparent border-outline-2 rounded-lg"
                            />
                            <ErrorMessage
                              name="password"
                              render={(msg) => (
                                <div className="text-14 p-1 text-red-500 ml-3">
                                  {t(msg)}
                                </div>
                              )}
                            />
                          </div>

                          <Button
                            type="primary"
                            $color="#369F17"
                            loading={isSubmitting}
                            htmlType="submit"
                            className="mt-6 text-14 h-[40px] w-[200px] font-medium rounded-lg flex justify-center items-center bg-primary text-[#fff!important]"
                          >
                            {t("Save")}
                          </Button>
                        </Form>
                      )}
                    </Formik>
                  </div>
                </div>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
}

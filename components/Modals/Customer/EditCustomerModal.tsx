import { Countries } from "@/data/countries";
import { nonWorkDomainsRegex } from "@/data/non-work-mails";
import { EditCustomerModalSchema } from "@/schema/auth";
import { ICustomerAdmin as ICustomer } from "@/types/customer";
import Axios from "@/utils/axios";
import { CheckCircleIcon, XCircleIcon } from "@heroicons/react/24/outline";
import { Modal as AntModal, Divider, ModalProps, Select, message } from "antd";
import { cn } from "@/utils/cn";
import { Spinner } from "flowbite-react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useEffect, useState } from "react";
import Button from "../../Customized/Button";
import Input from "../../Customized/Input";
import InputSelect from "../../Customized/InputSelect";
import Modal from "../../Customized/Modal";

interface EditCustomerModalModalProps extends ModalProps {
  customer: ICustomer;
  onUpdate: (updatedCustomer: any) => void;
}

export default function EditCustomerModal({
  customer,
  onUpdate,
  ...props
}: EditCustomerModalModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [vatId, setVatId] = useState("");
  const [vatIdChecking, setVatIdChecking] = useState(false);
  const [vatIdValid, setVatIdValid] = useState(false);

  const [emailLoading, setEmailLoading] = useState(false);
  const [emailInput, setEmailInput] = useState("");

  const [informationLoading, setInformationLoading] = useState(false);

  const handleEmailChangeClick = () => {
    let regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (regex.test(emailInput)) {
      // if (nonWorkDomainsRegex.test(emailInput as string)) {
      if (false) {
        message.info("Please enter a work email!");
      } else {
        AntModal.confirm({
          title: "Confirm Email Change",
          centered: true,
          okType: "danger",
          okText: "Confirm",
          content:
            "Are you sure you want to change the customer email? The customer wouldn't be able to login with their current email nor receive any app emails on it",
          onOk: () => {
            setEmailLoading(true);
          },
        });
      }
    } else {
      message.info("Please enter a valid email address!");
    }
  };

  const handleStripeSync = () => {
    AntModal.confirm({
      title: "Confirm Stripe Sync",
      centered: true,
      okType: "default",
      okText: "Confirm",
      content:
        "Are you sure you want to sync the customer details to Stripe? This will sync all the customer details to their respective stripe customer account",
      onOk: async () => {
        await Axios.post("/api/admin/sync-customer-stripe", {
          user_uuid: customer.UUID,
        }).then((res) => {
          if (res.data?.data?.ID) {
            message.success("Stripe synced successfully!");
            onUpdate({ ...customer, ...res.data?.data });
          }
        });
      },
    });
  };

  const handleStripeReset = () => {
    AntModal.confirm({
      title: "Confirm Stripe Reset",
      centered: true,
      okType: "danger",
      okText: "Confirm",
      content:
        "Are you sure you want to reset customer's Stripe? This will reset / unlink client's Stripe connection in our database. Existing Stripe customer and their invoices will not be affected. All future payments and invoices will be logged as a separate customer in stripe.",
      onOk: async () => {
        await Axios.post("/api/admin/reset-customer-stripe", {
          user_uuid: customer.UUID,
        }).then((res) => {
          if (res.data?.data?.ID) {
            message.success("Stripe resetted successfully!");
            onUpdate({ ...customer, ...res.data?.data });
          }
        });
      },
    });
  };

  const handleEmailChange = () => {
    Axios.post("/api/admin/change-customer-email", {
      new_email: emailInput,
      old_email: customer.EMAIL,
      user_uuid: customer.UUID,
    }).then((res) => {
      console.log(res);
      if (res.data?.data?.user?.id) {
        message.success("Email changed successfully!");
        onUpdate({ ...customer, EMAIL: res.data?.data?.user?.email });
      }
      setEmailLoading(false);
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
    if (emailLoading) {
      handleEmailChange();
    }
  }, [emailLoading]);

  useEffect(() => {
    setEmailInput(customer.EMAIL);
  }, [customer.EMAIL]);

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

  const handleSubmit = async (
    {
      A_DDRESS,
      FNAME,
      LNAME,
      COMPANY,
      VAT_ID,
      COUNTRY,
      CITY,
      POSTAL_CODE,
      BILLING_ID,
      MONTHLY_AI_CREDITS,
    }: any,
    { resetForm }: any
  ) => {
    let dataToSend = {
      UUID: customer.UUID,
      FNAME,
      LNAME,
      COMPANY,
      VAT_ID,
      COUNTRY,
      CITY,
      BILLING_ID,
      MONTHLY_AI_CREDITS,
      POSTAL_CODE,
      ADDRESS: A_DDRESS,
    };

    await Axios.post("/api/admin/change-customer-information", dataToSend).then(
      (res) => {
        if (res.data?.data?.ID) {
          message.success("Customer updated successfully!");
          onUpdate(res.data.data);
        }
      }
    );
  };

  return (
    <Modal
      {...props}
      centered
      width={600}
      title="Edit Customer"
      okType="primary"
      footer={false}
      cancelButtonProps={{
        className: cn("bg-[#F0F4F8] border-0", {
          // "max-w-[270px] mx-auto": created,
        }),
      }}
      okButtonProps={{
        // hidden: created,
        loading: submitting,
        danger: true,
        className: "bg-primary",
      }}
      okText="Save"
    >
      <div className="flex gap-3">
        <Button
          onClick={handleStripeSync}
          className="min-w-[120px] h-[44px] border-[#4BC34B] text-[#4BC34B]"
        >
          Sync Stripe
        </Button>
        <Button
          onClick={handleStripeReset}
          className="min-w-[120px] h-[44px] border-[#C34B4B] text-[#C34B4B]"
        >
          Reset Stripe
        </Button>
      </div>
      <Divider />
      <div className="flex items-center jsutify-center gap-3">
        <Input
          value={emailInput}
          onChange={(e) => setEmailInput(e.target.value)}
          placeholder="Email"
        />
        <Button
          className="h-[44px]"
          loading={emailLoading}
          disabled={emailInput === customer.EMAIL}
          type={emailInput === customer.EMAIL ? "default" : "primary"}
          onClick={handleEmailChangeClick}
        >
          Change Email
        </Button>
      </div>
      <Divider />
      <Formik
        initialValues={{
          ...customer,
          A_DDRESS: customer.ADDRESS,
        }}
        validationSchema={EditCustomerModalSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, setFieldValue, values, errors, handleBlur }) => (
          <Form>
            <div className="grid grid-cols-1 gap-x-6 gap-y-5">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="mb-1.5 block">
                    <label
                      htmlFor="FNAME"
                      className="text-14 text-gray-700 font-semibold"
                    >
                      First name*
                    </label>
                  </div>
                  <Field
                    id="FNAME"
                    type="text"
                    name="FNAME"
                    placeholder="First name"
                    className="w-full rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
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
                      Last name*
                    </label>
                  </div>
                  <Field
                    id="LNAME"
                    type="text"
                    name="LNAME"
                    placeholder="Last name"
                    className="w-full rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="LNAME"
                    component="div"
                    className="text-14 p-1 text-red-500"
                  />
                </div>
              </div>
              <div>
                <div className="mb-1.5 block">
                  <label
                    htmlFor="COMPANY"
                    className="text-14 text-gray-700 font-semibold"
                  >
                    Company*
                  </label>
                </div>
                <Field
                  id="COMPANY"
                  type="text"
                  name="COMPANY"
                  placeholder="Company"
                  className="w-full rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
                />
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{m}</div>
                  )}
                  name="COMPANY"
                  component="div"
                  className="text-14 p-1 text-red-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="mb-1.5 block">
                    <label
                      htmlFor="COUNTRY"
                      className="text-14 text-gray-700 font-semibold"
                    >
                      Country*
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
                    id="COUNTRY"
                    type="text"
                    name="COUNTRY"
                    placeholder="Country"
                    className="w-full rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
                    onChange={(val: any) => {
                      setFieldValue("COUNTRY", val);
                    }}
                  >
                    <Select.Option value="">Choose country</Select.Option>
                    {Countries.map((c, i) => (
                      <Select.Option key={i} value={c.country_name}>
                        {c.country_name}
                      </Select.Option>
                    ))}
                  </Field>
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="COUNTRY"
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
                      VAT ID
                    </label>
                  </div>

                  <div
                    className={cn(
                      "w-full rounded-lg pl-4 pr-3 text-14 border border-gray-300 focus:border-gray-500 shadow-none flex items-center justify-between",
                      {
                        "opacity-70": vatIdChecking,
                      }
                    )}
                  >
                    <Field
                      id="VAT_ID"
                      type="text"
                      name="VAT_ID"
                      placeholder="VAT ID"
                      disabled={vatIdChecking}
                      onBlur={(e: any) => {
                        handleBlur(e);
                        validateVatId();
                      }}
                      className={
                        "w-full pl-0 text-14 border-none focus:border-none border-transparent focus:border-transparent focus:ring-0 shadow-none"
                      }
                      onChange={(e: any) => {
                        // if (e.target.value?.trim()?.length > 11) return;

                        setFieldValue("VAT_ID", e.target.value?.trim());
                        setVatId(e.target.value?.trim());
                      }}
                    />
                    <div className="">
                      {vatIdChecking ? (
                        <Spinner size="sm" />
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
                      <div className="text-14 p-1 text-red-500">{m}</div>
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
                        Please enter a valid VAT Address
                      </div>
                    )}
                </div>
              </div>

              <div>
                <div className="mb-1.5 block">
                  <label
                    htmlFor="A_DDRESS"
                    className="text-14 text-gray-700 font-semibold"
                  >
                    Street and number*
                  </label>
                </div>
                <Field
                  id="A_DDRESS"
                  type="text"
                  name="A_DDRESS"
                  placeholder="Street and number"
                  className="w-full rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
                />
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{m}</div>
                  )}
                  name="A_DDRESS"
                  component="div"
                  className="text-14 p-1 text-red-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="mb-1.5 block">
                    <label
                      htmlFor="CITY"
                      className="text-14 text-gray-700 font-semibold"
                    >
                      City*
                    </label>
                  </div>
                  <Field
                    id="CITY"
                    type="text"
                    name="CITY"
                    placeholder="City"
                    className="w-full rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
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
                      Postal code*
                    </label>
                  </div>
                  <Field
                    id="POSTAL_CODE"
                    type="text"
                    name="POSTAL_CODE"
                    placeholder="Postal code"
                    className="w-full rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="POSTAL_CODE"
                    component="div"
                    className="text-14 p-1 text-red-500"
                  />
                </div>
              </div>
            </div>

            <Divider />

            <div className="grid gap-6 grid-cols-2">
              <div>
                <div className="mb-1.5 block">
                  <label
                    htmlFor="BILLING_ID"
                    className="text-14 text-gray-700 font-semibold"
                  >
                    Debtor ID
                  </label>
                </div>
                <Field
                  id="BILLING_ID"
                  type="number"
                  name="BILLING_ID"
                  placeholder="Debtor ID"
                  className="w-full rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
                />
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{m}</div>
                  )}
                  name="BILLING_ID"
                  component="div"
                  className="text-14 p-1 text-red-500"
                />
              </div>
              <div>
                <div className="mb-1.5 block">
                  <label
                    htmlFor="MONTHLY_AI_CREDITS"
                    className="text-14 text-gray-700 font-semibold"
                  >
                    Monthly AI Credits*
                  </label>
                </div>
                <Field
                  id="MONTHLY_AI_CREDITS"
                  type="number"
                  name="MONTHLY_AI_CREDITS"
                  placeholder="Monthly Ai Credits"
                  className="w-full rounded-lg pl-4 text-14 border-gray-300 focus:border-gray-500 shadow-none"
                />
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{m}</div>
                  )}
                  name="MONTHLY_AI_CREDITS"
                  component="div"
                  className="text-14 p-1 text-red-500"
                />
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4">
              <Button
                disabled={isSubmitting}
                onClick={props.onCancel}
                className="h-[44px]"
              >
                Close
              </Button>
              <Button
                htmlType="submit"
                type="primary"
                loading={isSubmitting}
                className="h-[44px]"
              >
                Save
              </Button>
            </div>
          </Form>
        )}
      </Formik>
    </Modal>
  );
}

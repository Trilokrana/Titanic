import Input from "@/components/Customized/Input";
import Modal from "@/components/Customized/Modal";
import { PlusCircleIcon } from "@/components/Icons";
import Axios from "@/utils/axios";
import { Form, message } from "antd";
import { ErrorMessage, Field, FieldArray, Formik } from "formik";
import * as Yup from "yup";
import React, { useRef, useState } from "react";

interface IContact {
  FNAME: string;
  LNAME: string;
  EMAIL: string;
  PHONE: string;
}

interface IPublisher {
  COMPANY_NAME: string;
  DISCOUNTS: string;
  NOTES: string;
  CONTACTS: IContact[];
}

interface IProps {
  mode?: "ADD" | "EDIT";
  domain: string;
  publisherToEdit?: IPublisher | null;
  onDone: () => void;
  [key: string]: any;
}

const validationSchema = Yup.object().shape({
  COMPANY_NAME: Yup.string().required("Company name is required"),
  DISCOUNTS: Yup.string(),
  NOTES: Yup.string(),
  CONTACTS: Yup.array().of(
    Yup.object().shape({
      FNAME: Yup.string().nullable(),
      LNAME: Yup.string().nullable(),
      EMAIL: Yup.string().nullable().email("Invalid email"),
      PHONE: Yup.string().nullable(),
    }),
  ),
});

const AddEditPublisherModal: React.FC<IProps> = ({
  mode = "ADD",
  domain,
  publisherToEdit = null,
  onDone,
  ...props
}) => {
  const formikForm = useRef(null) as any;
  const [saving, setSaving] = useState(false);

  let formikInitialValues;

  if (mode === "ADD") {
    formikInitialValues = {
      COMPANY_NAME: "",
      DISCOUNTS: "",
      NOTES: "",
      CONTACTS: [
        {
          FNAME: "",
          LNAME: "",
          EMAIL: "",
          PHONE: "",
        },
      ],
    };
  } else {
    formikInitialValues = {
      COMPANY_NAME: publisherToEdit?.COMPANY_NAME || "",
      DISCOUNTS: publisherToEdit?.DISCOUNTS || "",
      NOTES: publisherToEdit?.NOTES || "",
      CONTACTS: publisherToEdit?.CONTACTS || [
        {
          FNAME: "",
          LNAME: "",
          EMAIL: "",
          PHONE: "",
        },
      ],
    };
  }

  const handleAddPublisher = () => {
    if (formikForm.current) {
      formikForm.current.submitForm();
    }
  };

  const handleSubmit = async (values: IPublisher, { setSubmitting }: any) => {
    setSaving(true);
    setSubmitting(true);
    try {
      if (mode === "ADD") {
        await Axios.post("/api/admin/portfolio/delivery/create-publisher", {
          dataToCreate: values,
          domain,
        });
        message.success("Publisher created successfully!");
      } else {
        await Axios.post("/api/admin/portfolio/delivery/update-publisher", {
          dataToUpdate: values,
          // @ts-ignore
          publisherId: publisherToEdit?.PUBLISHER_ID,
          domain,
        });
        message.success("Publisher updated successfully!");
      }
      onDone();
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setSaving(false);
      setSubmitting(false);
    }
  };

  return (
    <Modal
      {...props}
      width={600}
      styles={{ body: { padding: "16px 30px" } }}
      okType="primary"
      cancelButtonProps={{ className: "bg-secondary border-0" }}
      okButtonProps={{
        loading: saving,
        danger: true,
        className: "bg-[#7575E5!important] hover:bg-[#7575E5CC!important]",
      }}
      title={
        <>
          <div>Deliver Order</div>
          <div className="text-sm font-normal mt-1.5">
            Are you sure you want to finish this order? Customer gets notified
            after finishing this order.
          </div>
        </>
      }
      okText="Submit"
      onOk={handleAddPublisher}
    >
      <Formik
        initialValues={formikInitialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        innerRef={formikForm}
      >
        {({ values, handleSubmit, isSubmitting }) => (
          <Form>
            <div className="grid grid-cols-2 gap-y-[12px] gap-x-[18px]">
              <div className="col-span-2">
                <div className="mb-2 block">
                  <label
                    htmlFor="COMPANY_NAME"
                    className="text-[15px] leading-24 text-content"
                  >
                    Company name (Company name on the invoice)
                  </label>
                </div>
                <Field
                  as={Input}
                  type="text"
                  id="COMPANY_NAME"
                  name="COMPANY_NAME"
                  placeholder="Company Name"
                  className="text-14 py-2.5 w-full rounded-md border-gray-300 focus:border-gray-500 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
                />
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{m}</div>
                  )}
                  name="COMPANY_NAME"
                  component="div"
                  className="text-xs pl-2 pt-1.5 text-red-500 text-12"
                />
              </div>

              <FieldArray name="CONTACTS">
                {({ remove, push }) => (
                  <div className="col-span-2 bg-gray-100 rounded p-3">
                    {values.CONTACTS.map((contact, index) => (
                      <div
                        key={index}
                        className="grid grid-cols-2 gap-3 mb-3 border-b pb-3"
                      >
                        <div className="col-span-1">
                          <div className="mb-2 block">
                            <label
                              htmlFor={`CONTACTS.${index}.FNAME`}
                              className="text-[15px] leading-24 text-content"
                            >
                              Contact name
                            </label>
                          </div>
                          <Field
                            as={Input}
                            type="text"
                            id={`CONTACTS.${index}.FNAME`}
                            name={`CONTACTS.${index}.FNAME`}
                            placeholder="First Name"
                            className="text-14 py-2.5 w-full bg-white! rounded-md border-gray-300 focus:border-gray-500 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
                          />
                          <ErrorMessage
                            render={(m) => (
                              <div className="text-14 p-1 text-red-500">
                                {m}
                              </div>
                            )}
                            name={`CONTACTS.${index}.FNAME`}
                            component="div"
                            className="text-xs pl-2 pt-1.5 text-red-500 text-12"
                          />
                        </div>

                        <div className="col-span-1">
                          <div className="mb-2 block">
                            <label
                              htmlFor={`CONTACTS.${index}.LNAME`}
                              className="text-[15px] leading-24 text-content"
                            >
                              Contact surname
                            </label>
                          </div>
                          <Field
                            as={Input}
                            type="text"
                            id={`CONTACTS.${index}.LNAME`}
                            name={`CONTACTS.${index}.LNAME`}
                            placeholder="Last Name"
                            className="text-14 py-2.5 w-full bg-white! rounded-md border-gray-300 focus:border-gray-500 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
                          />
                          <ErrorMessage
                            render={(m) => (
                              <div className="text-14 p-1 text-red-500">
                                {m}
                              </div>
                            )}
                            name={`CONTACTS.${index}.LNAME`}
                            component="div"
                            className="text-xs pl-2 pt-1.5 text-red-500 text-12"
                          />
                        </div>

                        <div className="col-span-1">
                          <div className="mb-2 block">
                            <label
                              htmlFor={`CONTACTS.${index}.EMAIL`}
                              className="text-[15px] leading-24 text-content"
                            >
                              Email address
                            </label>
                          </div>
                          <Field
                            as={Input}
                            type="email"
                            id={`CONTACTS.${index}.EMAIL`}
                            name={`CONTACTS.${index}.EMAIL`}
                            placeholder="Email"
                            className="text-14 py-2.5 w-full bg-white! rounded-md border-gray-300 focus:border-gray-500 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
                          />
                          <ErrorMessage
                            render={(m) => (
                              <div className="text-14 p-1 text-red-500">
                                {m}
                              </div>
                            )}
                            name={`CONTACTS.${index}.EMAIL`}
                            component="div"
                            className="text-xs pl-2 pt-1.5 text-red-500 text-12"
                          />
                        </div>

                        <div className="col-span-1">
                          <div className="mb-2 block">
                            <label
                              htmlFor={`CONTACTS.${index}.PHONE`}
                              className="text-[15px] leading-24 text-content"
                            >
                              Phone Number
                            </label>
                          </div>
                          <Field
                            as={Input}
                            type="text"
                            id={`CONTACTS.${index}.PHONE`}
                            name={`CONTACTS.${index}.PHONE`}
                            placeholder="Phone"
                            className="text-14 py-2.5 w-full bg-white! rounded-md border-gray-300 focus:border-gray-500 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
                          />
                          <ErrorMessage
                            render={(m) => (
                              <div className="text-14 p-1 text-red-500">
                                {m}
                              </div>
                            )}
                            name={`CONTACTS.${index}.PHONE`}
                            component="div"
                            className="text-xs pl-2 pt-1.5 text-red-500 text-12"
                          />
                        </div>

                        <div className="col-span-2 text-right">
                          {values.CONTACTS.length > 1 && (
                            <button
                              type="button"
                              className="text-red-500"
                              onClick={() => remove(index)}
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                    ))}

                    <div className="col-span-2">
                      <button
                        type="button"
                        className="text-[#7575E5] mt-1.5 flex items-center gap-1.5 cursor-pointer"
                        onClick={() =>
                          push({ FNAME: "", LNAME: "", EMAIL: "", PHONE: "" })
                        }
                      >
                        <PlusCircleIcon className="w-4 stroke-[#7575E5]!" />
                        <span>Add another contact</span>
                      </button>
                    </div>
                  </div>
                )}
              </FieldArray>

              <div className="col-span-2">
                <div className="mb-2 block">
                  <label
                    htmlFor="DISCOUNTS"
                    className="text-[15px] leading-24 text-content"
                  >
                    Discounts
                  </label>
                </div>
                <Field
                  as="textarea"
                  rows={2}
                  type="text"
                  id="DISCOUNTS"
                  name="DISCOUNTS"
                  placeholder="Describe the discount"
                  className="text-14 py-2.5 w-full rounded-md border-gray-300 focus:border-gray-500 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
                />
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{m}</div>
                  )}
                  name="DISCOUNTS"
                  component="div"
                  className="text-xs pl-2 pt-1.5 text-red-500 text-12"
                />
              </div>
              <div className="col-span-2">
                <div className="mb-2 block">
                  <label
                    htmlFor="NOTES"
                    className="text-[15px] leading-24 text-content"
                  >
                    Notes
                  </label>
                </div>
                <Field
                  as="textarea"
                  rows={3}
                  type="text"
                  id="NOTES"
                  name="NOTES"
                  placeholder="Notes"
                  className="text-14 py-2.5 w-full rounded-md border-gray-300 focus:border-gray-500 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
                />
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{m}</div>
                  )}
                  name="NOTES"
                  component="div"
                  className="text-xs pl-2 pt-1.5 text-red-500 text-12"
                />
              </div>
            </div>
          </Form>
        )}
      </Formik>
    </Modal>
  );
};

export default AddEditPublisherModal;

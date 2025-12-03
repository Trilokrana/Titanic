import Input from "@/components/Customized/Input";
import Modal from "@/components/Customized/Modal";
import Axios from "@/utils/axios";
import { Form, message } from "antd";
import { ErrorMessage, Field, Formik } from "formik";
import * as Yup from "yup";
import React, { useRef, useState } from "react";

interface IContact {
  ID?: string;
  FNAME: string;
  LNAME: string;
  EMAIL: string;
  PHONE: string;
}

interface IProps {
  mode?: "add" | "edit" | null;
  publisherId: string;
  onDone: () => void;
  contact?: IContact | null;
  [key: string]: any;
}

const validationSchema = Yup.object().shape({
  FNAME: Yup.string().nullable(),
  LNAME: Yup.string().nullable(),
  EMAIL: Yup.string().nullable().email("Invalid email"),
  PHONE: Yup.string().nullable(),
});

const AddEditPublisherContactModal: React.FC<IProps> = ({
  mode = "add",
  publisherId,
  onDone,
  contact,
  ...props
}) => {
  const formikForm = useRef(null) as any;
  const [saving, setSaving] = useState(false);

  let formikInitialValues;

  if (mode === "add") {
    formikInitialValues = {
      FNAME: "",
      LNAME: "",
      EMAIL: "",
      PHONE: "",
    };
  } else {
    formikInitialValues = {
      FNAME: contact?.FNAME || "",
      LNAME: contact?.LNAME || "",
      EMAIL: contact?.EMAIL || "",
      PHONE: contact?.PHONE || "",
    };
  }

  const handleAddPublisherContact = () => {
    if (formikForm.current) {
      formikForm.current.submitForm();
    }
  };

  const handleSubmit = async (values: IContact) => {
    setSaving(true);
    try {
      if (mode === "add") {
        await Axios.post(
          "/api/admin/publisher-management/add-publisher-contact",
          {
            PUBLISHER_ID: publisherId,
            dataToInsert: values,
          },
        );
        message.success("Publisher created successfully!");
      } else {
        await Axios.post(
          "/api/admin/publisher-management/update-publisher-contact",
          {
            dataToUpdate: values,
            CONTACT_ID: contact?.ID,
          },
        );
        message.success("Publisher updated successfully!");
      }
      onDone();
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setSaving(false);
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
          <div>{mode === "edit" ? "Edit Contact" : "Add Contact"}</div>
          <div className="text-sm font-normal mt-1.5">
            {mode === "edit"
              ? "Edit the details of the contact."
              : "Add a new contact to the publisher."}
          </div>
        </>
      }
      okText="Submit"
      onOk={handleAddPublisherContact}
    >
      <Formik
        initialValues={formikInitialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        innerRef={formikForm}
        enableReinitialize={true}
      >
        <form>
          <div className="space-y-4 pb-3">
            <div className="col-span-1">
              <div className="mb-2 block">
                <label
                  htmlFor={`FNAME`}
                  className="text-[15px] leading-24 text-content"
                >
                  Contact name
                </label>
              </div>
              <Field
                as={Input}
                type="text"
                id={`FNAME`}
                name={`FNAME`}
                placeholder="First Name"
                className="text-14 py-2.5 w-full !bg-white rounded-md border-gray-300 focus:border-gray-500 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
              />
              <ErrorMessage
                render={(m) => (
                  <div className="text-14 p-1 text-red-500">{m}</div>
                )}
                name={`FNAME`}
                component="div"
                className="text-xs pl-2 pt-1.5 text-red-500 text-12"
              />
            </div>

            <div className="col-span-1">
              <div className="mb-2 block">
                <label
                  htmlFor={`LNAME`}
                  className="text-[15px] leading-24 text-content"
                >
                  Contact surname
                </label>
              </div>
              <Field
                as={Input}
                type="text"
                id={`LNAME`}
                name={`LNAME`}
                placeholder="Last Name"
                className="text-14 py-2.5 w-full !bg-white rounded-md border-gray-300 focus:border-gray-500 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
              />
              <ErrorMessage
                render={(m) => (
                  <div className="text-14 p-1 text-red-500">{m}</div>
                )}
                name={`LNAME`}
                component="div"
                className="text-xs pl-2 pt-1.5 text-red-500 text-12"
              />
            </div>

            <div className="col-span-1">
              <div className="mb-2 block">
                <label
                  htmlFor={`EMAIL`}
                  className="text-[15px] leading-24 text-content"
                >
                  Email address
                </label>
              </div>
              <Field
                as={Input}
                type="email"
                id={`EMAIL`}
                name={`EMAIL`}
                placeholder="Email"
                className="text-14 py-2.5 w-full !bg-white rounded-md border-gray-300 focus:border-gray-500 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
              />
              <ErrorMessage
                render={(m) => (
                  <div className="text-14 p-1 text-red-500">{m}</div>
                )}
                name={`EMAIL`}
                component="div"
                className="text-xs pl-2 pt-1.5 text-red-500 text-12"
              />
            </div>

            <div className="col-span-1">
              <div className="mb-2 block">
                <label
                  htmlFor={`PHONE`}
                  className="text-[15px] leading-24 text-content"
                >
                  Phone Number
                </label>
              </div>
              <Field
                as={Input}
                type="text"
                id={`PHONE`}
                name={`PHONE`}
                placeholder="Phone"
                className="text-14 py-2.5 w-full !bg-white rounded-md border-gray-300 focus:border-gray-500 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
              />
              <ErrorMessage
                render={(m) => (
                  <div className="text-14 p-1 text-red-500">{m}</div>
                )}
                name={`PHONE`}
                component="div"
                className="text-xs pl-2 pt-1.5 text-red-500 text-12"
              />
            </div>
          </div>
        </form>
      </Formik>
    </Modal>
  );
};

export default AddEditPublisherContactModal;

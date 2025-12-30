import React, { useRef, useState } from "react";
import {
  EditIcon,
  PlusCircleIcon,
  SaveIcon,
  SettingsIcon,
  XIcon,
} from "../Icons";
import { TPublisher } from "@/types/publisher";
import Spinner from "@/components/Customized/Spinner";
import Button from "../Customized/Button";
import Show from "./Show";
import Input from "../Customized/Input";
import { message } from "antd";
import { ErrorMessage, Field, FieldArray, Form, Formik } from "formik";
import * as Yup from "yup";
import Axios from "@/utils/axios";
import { Table as AntdTable, Popconfirm } from "antd";
import moment from "moment";
import { MinusCircleIcon, PlusIcon } from "@heroicons/react/24/outline";
import AddEditPublisherContactModal from "../Modals/Portfolio/AddEditPublisherContactModal";
import IUProtected from "./IUProtected";

interface IContact {
  FNAME: string;
  LNAME: string;
  EMAIL: string;
  PHONE: string;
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

const AdminPublisherGeneralInfoView: React.FC<{
  publisherInfo: TPublisher | null;
  loading: boolean;
  onUpdated: () => void;
}> = ({ publisherInfo, loading, onUpdated }) => {
  const contactsPageSize = 5;
  const formikForm = useRef(null) as any;
  const [saving, setSaving] = useState(false);
  const [contactsPage, setContactsPage] = useState(1);
  const contactsData = publisherInfo?.CONTACTS || [];
  const [mode, setMode] = useState<"view" | "edit">("view");
  const [contactMode, setContactMode] = useState<"add" | "edit" | null>(null);
  const [selectedContact, setSelectedContact] = useState<IContact | null>(null);

  const paginatedContacts = contactsData.slice(
    (contactsPage - 1) * contactsPageSize,
    contactsPage * contactsPageSize,
  );

  const formikInitialValues = {
    COMPANY_NAME: publisherInfo?.COMPANY_NAME || "",
    DISCOUNTS: publisherInfo?.DISCOUNTS || "",
    NOTES: publisherInfo?.NOTES || "",
    CONTACTS: publisherInfo?.CONTACTS || [
      {
        FNAME: "",
        LNAME: "",
        EMAIL: "",
        PHONE: "",
      },
    ],
  } as TPublisher;

  const handlePublisherUpdate = async (values: TPublisher) => {
    setSaving(true);
    try {
      await Axios.post("/api/admin/publisher-management/update-publisher", {
        dataToUpdate: values,
        publisherId: publisherInfo?.ID,
      });
      message.success("Publisher updated successfully!");
      setMode("view");
      onUpdated();
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteContact = async (contactId: string) => {
    try {
      await Axios.post(
        "/api/admin/publisher-management/delete-publisher-contact",
        {
          CONTACT_ID: contactId,
        },
      );
      message.success("Contact deleted successfully!");
      onUpdated();
    } catch (error: any) {
      message.error(error.message);
    }
  };

  const handleAddContact = () => {
    setContactMode("add");
    setSelectedContact(null);
  };

  const handleEditContact = (contactId: string) => {
    const contact = contactsData.find((c) => c.ID === contactId);
    if (contact) {
      setContactMode("edit");
      setSelectedContact(contact);
    }
  };

  return (
    <>
      <AddEditPublisherContactModal
        publisherId={publisherInfo?.ID!}
        mode={contactMode}
        contact={selectedContact}
        onDone={() => {
          setContactMode(null);
          setSelectedContact(null);
          onUpdated();
        }}
        open={contactMode === "edit" || contactMode === "add"}
        onCancel={() => setContactMode(null)}
      />
      <div className="flex flex-col bg-white rounded-xl border border-gray-200 border-solid shadow-sm">
        <div className="flex flex-col px-6 pt-6 pb-3 w-full font-semibold border-b border-gray-200 border-solid max-md:px-5 ">
          <div className="flex gap-1 max-md:flex-wrap">
            <div className="flex-1 text-lg leading-7 text-gray-900 ">
              General Information
            </div>
            <IUProtected permissions={["PUBLISHERS-ALL-manage"]}>
              <div className="flex cursor-pointer items-center gap-1.5  my-auto text-sm leading-5 text-indigo-700 whitespace-nowrap">
                <Show IF={mode === "view"}>
                  <>
                    <Button
                      onClick={() => handleAddContact()}
                      className="flex gap-1.5"
                      type="primary"
                    >
                      <PlusCircleIcon className="w-4 h-4 !stroke-white" />
                      <div>Add Contact</div>
                    </Button>
                    <Button
                      onClick={() => setMode("edit")}
                      className="flex gap-1.5"
                      type="primary"
                    >
                      <SettingsIcon className="stroke-white w-4 h-4 cursor-pointer" />
                      <div>Edit</div>
                    </Button>
                  </>
                </Show>
                <Show IF={mode === "edit"}>
                  <div className="flex gap-1.5">
                    <Button
                      onClick={() => setMode("view")}
                      className="flex gap-1.5"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={() => formikForm.current?.handleSubmit()}
                      className="flex gap-1.5"
                      loading={saving}
                    >
                      <SaveIcon className="w-3.5" />
                      <div>Save changes</div>
                    </Button>
                  </div>
                </Show>
              </div>
            </IUProtected>
          </div>
        </div>
        {loading ? (
          <div className="flex p-6 justify-center items-center w-full h-[400px]">
            <Spinner />
          </div>
        ) : (
          <>
            <Show IF={mode === "view"}>
              <div className="flex flex-col p-6 w-full">
                <div className="text-sm font-medium leading-5 text-gray-400 ">
                  Company name
                </div>
                <div className="justify-center py-2 text-base leading-6 text-gray-900 ">
                  {publisherInfo?.COMPANY_NAME}
                </div>
                <div className="mt-4 text-sm font-medium leading-5 text-gray-400 ">
                  Total Paid
                </div>
                <div className="justify-center py-2 text-base leading-6 text-gray-900 ">
                  {publisherInfo?.TOTAL_EK
                    ? publisherInfo?.TOTAL_EK + " €"
                    : "-"}
                </div>
                <div className="mt-4 text-sm font-medium leading-5 text-gray-400 ">
                  Discounts
                </div>
                <div className="justify-center py-2 text-base leading-6 text-gray-900 ">
                  {publisherInfo?.DISCOUNTS ?? "-"}
                </div>
                <div className="mt-4 text-sm font-medium leading-5 text-gray-400 ">
                  Notes (Internal to this publisher)
                </div>
                <div className="justify-center py-2 text-base leading-6 text-gray-900 ">
                  {publisherInfo?.NOTES ?? "-"}
                </div>

                <div className="mt-6">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left border">
                      <thead className="text-xs text-[#475467] border-y">
                        <tr>
                          <th className="px-6 py-3 font-normal">
                            Contact name
                          </th>
                          <th className="px-6 py-3 font-normal">
                            Email address
                          </th>
                          <th className="px-6 py-3 font-normal">
                            Phone Number
                          </th>
                          <th className="px-6 py-3 font-normal">Added On</th>
                          <th className="px-6 py-3 font-normal"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedContacts.map((record, idx) => (
                          <tr
                            key={record.ID || idx}
                            className="bg-white border-b"
                          >
                            <td className="px-6 py-4">
                              <span className="text-base text-gray-900">
                                {record.FNAME || record.LNAME
                                  ? `${record.FNAME ?? ""} ${
                                      record.LNAME ?? ""
                                    }`.trim()
                                  : "-"}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex gap-2 items-center">
                                {record.EMAIL ?? "-"}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex gap-2 items-center">
                                {record.PHONE ?? "-"}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex gap-2 items-center">
                                {record.CREATED_AT
                                  ? moment(record.CREATED_AT).format(
                                      "DD/MM/YYYY",
                                    )
                                  : "-"}
                              </div>
                            </td>
                            <td className="px-6 py-4 flex gap-2 items-center justify-end">
                              <IUProtected
                                permissions={["PUBLISHERS-ALL-manage"]}
                              >
                                <SettingsIcon
                                  onClick={() => handleEditContact(record?.ID)}
                                  className="stroke-content w-5 h-5 cursor-pointer"
                                />
                                <Popconfirm
                                  title="Are you sure you want to delete this contact?"
                                  onConfirm={() =>
                                    handleDeleteContact(record?.ID)
                                  }
                                  okText="Yes"
                                  cancelText="No"
                                  okButtonProps={{
                                    style: {
                                      backgroundColor: "#ef4444",
                                      borderColor: "#ef4444",
                                    },
                                  }}
                                >
                                  <MinusCircleIcon className="stroke-content w-5 h-5 cursor-pointer" />
                                </Popconfirm>
                              </IUProtected>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {/* Pagination */}
                  <div className="pt-4 flex justify-end items-center">
                    <div className="flex justify-end items-center">
                      {/* Simple pagination */}
                      <nav className="inline-flex -space-x-px">
                        <button
                          className="px-3 py-1 border rounded-l hover:bg-gray-100"
                          disabled={contactsPage === 1}
                          onClick={() => setContactsPage(contactsPage - 1)}
                        >
                          Prev
                        </button>
                        <span className="px-4 py-1 border-t border-b">
                          {contactsPage}
                        </span>
                        <button
                          className="px-3 py-1 border rounded-r hover:bg-gray-100"
                          disabled={
                            contactsPage * contactsPageSize >=
                            contactsData.length
                          }
                          onClick={() => setContactsPage(contactsPage + 1)}
                        >
                          Next
                        </button>
                      </nav>
                    </div>
                  </div>
                </div>
              </div>
            </Show>
            <Show IF={mode === "edit"}>
              <Formik
                initialValues={formikInitialValues}
                validationSchema={validationSchema}
                onSubmit={handlePublisherUpdate}
                innerRef={formikForm}
              >
                {({ values }) => (
                  <Form>
                    <div className="grid grid-cols-2 p-6 gap-6">
                      <div className="flex flex-col col-span-2 gap-1.5">
                        <label
                          htmlFor="COMPANY_NAME"
                          className="font-medium text-sm text-gray-400"
                        >
                          Company name
                        </label>
                        <Field
                          as={Input}
                          type="text"
                          id="COMPANY_NAME"
                          name="COMPANY_NAME"
                          placeholder="Company Name"
                          className=""
                          autoComplete="new-password"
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

                      <div className="flex flex-col col-span-2 gap-1.5">
                        <label
                          htmlFor="DISCOUNTS"
                          className="font-medium text-sm text-gray-400"
                        >
                          Discounts
                        </label>

                        <Field
                          as="textarea"
                          rows={2}
                          type="text"
                          id="DISCOUNTS"
                          name="DISCOUNTS"
                          placeholder="Describe the discount"
                          autoComplete="new-password"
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

                      <div className="flex flex-col col-span-2 gap-1.5">
                        <label
                          htmlFor="NOTES"
                          className="font-medium text-sm text-gray-400"
                        >
                          Notes (Internal to this publisher)
                        </label>

                        <Field
                          as="textarea"
                          rows={3}
                          type="text"
                          id="NOTES"
                          name="NOTES"
                          placeholder="Notes"
                          autoComplete="new-password"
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
            </Show>
          </>
        )}
      </div>
    </>
  );
};

export default AdminPublisherGeneralInfoView;

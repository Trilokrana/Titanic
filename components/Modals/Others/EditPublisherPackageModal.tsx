import Axios from "@/utils/axios";
import { message, ModalProps, Input as AntInput, Select, Switch } from "antd";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useState } from "react";
import * as Yup from "yup";
import Modal from "../../Customized/Modal";
import Input from "@/components/Customized/Input";
import Show from "@/components/Others/Show";

const { TextArea } = AntInput;

const typeOptions = [
  { label: "Amount Based", value: "amount" },
  { label: "Quantity Based", value: "quantity" },
];

interface EditPublisherPackageModalProps extends ModalProps {
  onSuccess: () => void;
  packageData?: {
    ID: string;
    IS_ACTIVE: boolean;
    PACKAGE_NAME: string;
    ALL_PRODUCTS: boolean;
    NOTES?: string | null;
  };
}

export default function EditPublisherPackageModal({
  onSuccess,
  ...props
}: EditPublisherPackageModalProps) {
  const [loading, setLoading] = useState<boolean>(false);

  const initialValues = {
    PACKAGE_NAME: props.packageData?.PACKAGE_NAME || "",
    ALL_PRODUCTS: props.packageData?.ALL_PRODUCTS ?? true,
    NOTES: props.packageData?.NOTES || "",
    IS_ACTIVE: props.packageData?.IS_ACTIVE ?? true,
  };

  console.log("Initial Values:", props.packageData);

  const validationSchema = Yup.object({
    PACKAGE_NAME: Yup.string()
      .trim()
      .min(1, "Package name is required")
      .required("Package name is required"),
    ALL_PRODUCTS: Yup.boolean().required("All Products is required"),
    NOTES: Yup.string(),
  });

  const handleSubmit = async (
    values: typeof initialValues,
    { resetForm }: any,
  ) => {
    try {
      setLoading(true);
      await Axios.post("/api/admin/publisher-package/update-package", {
        ...values,
        ID: props.packageData?.ID,
      });
      message.success("Package updated successfully!");
      resetForm();
      onSuccess();
    } catch (err: any) {
      message.error(err?.response?.data?.message ?? "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      enableReinitialize
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
    >
      {({ values, setFieldValue, isValid, dirty, resetForm }) => (
        <Modal
          {...props}
          title={
            <div className="flex items-center">Edit Publisher Package</div>
          }
          okButtonProps={{
            className: "bg-primary",
            loading,
            disabled: !isValid || !dirty,
          }}
          cancelButtonProps={{ disabled: loading }}
          onOk={() => {
            const form: any = document.getElementById(
              "update-publisher-package-form",
            );
            if (form)
              form.dispatchEvent(
                new Event("submit", { cancelable: true, bubbles: true }),
              );
          }}
          onCancel={() => {
            resetForm();
            // @ts-ignore
            props?.onCancel();
          }}
          okText="Update"
          cancelText="Cancel"
          maskClosable={false}
        >
          <Form id="update-publisher-package-form">
            <div className="mt-4 mb-4 text-16 font-medium flex gap-2 items-center">
              <Switch
                checked={values.IS_ACTIVE}
                size="small"
                onChange={(checked) => {
                  setFieldValue("IS_ACTIVE", checked);
                }}
                style={{
                  backgroundColor: values.IS_ACTIVE ? "#2563eb" : "#d1d5db",
                }}
              />
              <span className="text-14">
                {values.IS_ACTIVE ? "Active" : "Inactive"}
              </span>
            </div>
            <div className="mb-1.5 text-16 font-medium">Package Name</div>
            <Field name="PACKAGE_NAME">
              {({ field }: any) => (
                <Input {...field} placeholder="Enter package name" />
              )}
            </Field>
            <ErrorMessage
              name="PACKAGE_NAME"
              component="div"
              className="text-red-500 text-xs mt-1"
            />

            <div className="mt-4 mb-1.5 text-16 font-medium">Notes</div>
            <Field name="NOTES">
              {({ field }: any) => (
                <TextArea
                  {...field}
                  placeholder="Add notes (optional)"
                  rows={3}
                />
              )}
            </Field>
            <ErrorMessage
              name="NOTES"
              component="div"
              className="text-red-500 text-xs mt-1"
            />

            <div className="mt-4 mb-1.5 text-16 font-medium flex gap-2 items-center">
              <Switch
                checked={values.ALL_PRODUCTS}
                size="small"
                onChange={(checked) => {
                  setFieldValue("ALL_PRODUCTS", checked);
                }}
                style={{
                  backgroundColor: values.ALL_PRODUCTS ? "#2563eb" : "#d1d5db",
                }}
              />
              <span className="text-14">All Products</span>
            </div>
            <div>
              <Show IF={values.ALL_PRODUCTS}>
                <div className="mt-4 text-xs font-medium">
                  *This package applies to all products.
                </div>
              </Show>
              <Show IF={!values.ALL_PRODUCTS}>
                <div className="mt-4 text-xs font-medium">
                  *This package applies to selected products only.
                </div>
              </Show>
            </div>
          </Form>
        </Modal>
      )}
    </Formik>
  );
}

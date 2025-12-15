import Axios from "@/utils/axios";
import {
  message,
  ModalProps,
  Input as AntInput,
  Select,
  Spin,
  Switch,
} from "antd";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useState, useEffect, useRef } from "react";
import * as Yup from "yup";
import Modal from "../../Customized/Modal";
import Input from "@/components/Customized/Input";

const { TextArea } = AntInput;

const typeOptions = [
  { label: "Money Based", value: "amount" },
  { label: "Quantity Based", value: "quantity" },
];

interface AddPublisherPackageModalProps extends ModalProps {
  onSuccess: () => void;
}

type PublisherOption = {
  COMPANY_NAME: string | null;
  ID: string;
  EMAIL: string | null;
};

type ProductOption = {
  DOMAIN: string;
  ID?: string; // Add ID if your API returns it
};

export default function AddPublisherPackageModal({
  onSuccess,
  ...props
}: AddPublisherPackageModalProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [publisherOptions, setPublisherOptions] = useState<PublisherOption[]>(
    []
  );
  const [publisherFetching, setPublisherFetching] = useState<boolean>(false);

  const [productOptions, setProductOptions] = useState<ProductOption[]>([]);
  const [productFetching, setProductFetching] = useState<boolean>(false);

  const publisherSearchTimeout = useRef<NodeJS.Timeout | null>(null);
  const productSearchTimeout = useRef<NodeJS.Timeout | null>(null);

  const initialValues = {
    PACKAGE_NAME: "",
    PUBLISHER_ID: "",
    TYPE: "amount",
    ALL_PRODUCTS: true,
    PRODUCTS: [],
    QUANTITY: "",
    AMOUNT: "",
    PACKAGE_COST: "",
    NOTES: "",
  };

  const validationSchema = Yup.object({
    PACKAGE_NAME: Yup.string()
      .trim()
      .min(1, "Package name is required")
      .required("Package name is required"),
    PUBLISHER_ID: Yup.string().required("Publisher is required"),
    TYPE: Yup.string().required("Type is required"),
    ALL_PRODUCTS: Yup.boolean().required("All Products is required"),
    PRODUCTS: Yup.array().when("ALL_PRODUCTS", {
      is: false,
      then: (schema) =>
        schema
          .min(1, "Please select at least one product")
          .required("Products are required"),
      otherwise: (schema) => schema.notRequired(),
    }),
    AMOUNT: Yup.number().when("TYPE", {
      is: "amount",
      then: (schema) => schema.required("Amount is required"),
      otherwise: (schema) => schema.notRequired(),
    }),
    QUANTITY: Yup.number().when("TYPE", {
      is: "quantity",
      then: (schema) => schema.required("Quantity is required"),
      otherwise: (schema) => schema.notRequired(),
    }),
    PACKAGE_COST: Yup.number().required("Package cost is required"),
    NOTES: Yup.string(),
  });

  const handleSubmit = async (
    values: typeof initialValues,
    { resetForm }: any
  ) => {
    try {
      setLoading(true);
      await Axios.post("/api/admin/publisher-package/create-package", values);
      message.success("Package created successfully!");
      resetForm();
      setProductOptions([]);
      setPublisherOptions([]);
      onSuccess();
    } catch (err: any) {
      message.error(err?.response?.data?.message ?? "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  // Debounced fetch publishers from API based on search value
  const handlePublisherSearch = (value: string) => {
    if (publisherSearchTimeout.current) {
      clearTimeout(publisherSearchTimeout.current);
    }
    publisherSearchTimeout.current = setTimeout(async () => {
      setPublisherFetching(true);
      try {
        const resp = await Axios.post(
          "/api/admin/publisher-management/get-publishers",
          { search: value }
        );
        setPublisherOptions(
          resp.data?.data?.map((p: any) => ({
            COMPANY_NAME: p.COMPANY_NAME,
            ID: p.ID,
            EMAIL: p.CONTACTS?.[0]?.EMAIL,
          })) || []
        );
      } catch (err) {
        setPublisherOptions([]);
      } finally {
        setPublisherFetching(false);
      }
    }, 600); // 600ms debounce.com
  };

  // Debounced fetch products from API based on search value
  const handleProductSearch = (value: string, publisherId: string) => {
    if (productSearchTimeout.current) {
      clearTimeout(productSearchTimeout.current);
    }
    productSearchTimeout.current = setTimeout(async () => {
      setProductFetching(true);
      try {
        const resp = await Axios.post(
          "/api/admin/publisher-management/get-publisher-domains",
          {
            search: value,
            publisherId,
          }
        );
        setProductOptions(
          resp.data?.data?.map((p: any) => ({
            DOMAIN: p.DOMAIN,
          })) || []
        );
      } catch (err) {
        setProductOptions([]);
      } finally {
        setProductFetching(false);
      }
    }, 600); // 600ms debounce
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
    >
      {({ values, setFieldValue, isValid, dirty, resetForm }) => (
        <Modal
          {...props}
          title={
            <div className="flex items-center">Create Publisher Package</div>
          }
          okButtonProps={{
            className: "bg-primary text-white",
            loading,
            disabled: !isValid || !dirty,
          }}
          cancelButtonProps={{ disabled: loading }}
          onOk={() => {
            const form: any = document.getElementById(
              "create-publisher-package-form"
            );
            if (form)
              form.dispatchEvent(
                new Event("submit", { cancelable: true, bubbles: true })
              );
          }}
          onCancel={() => {
            resetForm();
            // @ts-ignore
            props?.onCancel();
          }}
          okText="Create"
          cancelText="Cancel"
          maskClosable={false}
        >
          <Form id="create-publisher-package-form">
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

            <div className="mt-4 mb-1.5 text-16 font-medium">
              Select Publisher
            </div>
            <Field name="PUBLISHER_ID">
              {({ field }: any) => (
                <Select
                  showSearch
                  labelInValue
                  placeholder="Select publisher"
                  options={
                    publisherFetching
                      ? []
                      : publisherOptions?.map((p: any) => ({
                          label: (
                            <div>
                              <div>{p.COMPANY_NAME || p.EMAIL}</div>
                              <div className="text-xs text-gray-500">
                                {p.EMAIL}
                              </div>
                            </div>
                          ),
                          value: p.ID,
                          companyName: p.COMPANY_NAME,
                          email: p.EMAIL,
                        }))
                  }
                  notFoundContent={
                    publisherFetching ? (
                      <div className="w-full flex justify-center items-center h-20">
                        <Spin size="small" />
                      </div>
                    ) : null
                  }
                  value={
                    field.value
                      ? {
                          value: field.value,
                          label:
                            publisherOptions.find(
                              (p: any) => p.ID === field.value
                            )?.COMPANY_NAME ||
                            publisherOptions.find(
                              (p: any) => p.ID === field.value
                            )?.EMAIL ||
                            "",
                        }
                      : undefined
                  }
                  onChange={(option) => {
                    const selected = publisherOptions.find(
                      (p: any) => p.ID === option.value
                    );
                    setFieldValue("PUBLISHER_ID", selected?.ID || "");
                  }}
                  onSearch={handlePublisherSearch}
                  filterOption={false}
                  loading={publisherFetching}
                  style={{ width: "100%", height: "44px" }}
                />
              )}
            </Field>
            <ErrorMessage
              name="PUBLISHER_ID"
              component="div"
              className="text-red-500 text-xs mt-1"
            />

            <div className="mt-4 mb-1.5 text-16 font-medium">Select Type</div>
            <Field name="TYPE">
              {({ field }: any) => (
                <Select
                  options={typeOptions}
                  value={field.value}
                  onChange={(val) => setFieldValue("TYPE", val)}
                  style={{ width: "100%", height: "44px" }}
                />
              )}
            </Field>
            <ErrorMessage
              name="TYPE"
              component="div"
              className="text-red-500 text-xs mt-1"
            />

            <div className="mt-4 mb-1.5 text-16 font-medium flex justify-between items-center">
              <span>Select Products</span>
              <div className="flex items-center gap-2">
                <Switch
                  checked={values.ALL_PRODUCTS}
                  size="small"
                  onChange={(checked) => {
                    setFieldValue("ALL_PRODUCTS", checked);
                  }}
                />
                <span className="text-14">All Products</span>
              </div>
            </div>
            <Field name="PRODUCTS">
              {({ field, form }: any) => (
                <Select
                  mode="multiple"
                  showSearch
                  placeholder="Select products"
                  options={
                    productFetching
                      ? []
                      : productOptions?.map((p: any) => ({
                          label: p.DOMAIN,
                          value: p.DOMAIN,
                        }))
                  }
                  notFoundContent={
                    productFetching ? (
                      <div className="w-full flex justify-center items-center h-20">
                        <Spin size="small" />
                      </div>
                    ) : null
                  }
                  value={field.value}
                  onChange={(val) => form.setFieldValue("PRODUCTS", val)}
                  onSearch={(val) =>
                    handleProductSearch(val, form.values.PUBLISHER_ID)
                  }
                  filterOption={false}
                  loading={productFetching}
                  style={{ width: "100%", height: "44px" }}
                  disabled={!form.values.PUBLISHER_ID || values.ALL_PRODUCTS}
                />
              )}
            </Field>
            <ErrorMessage
              name="PRODUCTS"
              component="div"
              className="text-red-500 text-xs mt-1"
            />

            <div className="mt-4 text-16 font-medium">Package Cost</div>
            <Field name="PACKAGE_COST">
              {({ field }: any) => (
                <Input
                  {...field}
                  placeholder="Enter package cost"
                  type="number"
                />
              )}
            </Field>
            <ErrorMessage
              name="PACKAGE_COST"
              component="div"
              className="text-red-500 text-xs mt-1"
            />

            <div className="mt-4 mb-1.5 text-16 font-medium">
              {values.TYPE === "amount" ? "Package Amount" : "Package Quantity"}
            </div>
            {values.TYPE === "amount" ? (
              <>
                <Field name="AMOUNT">
                  {({ field }: any) => (
                    <Input
                      {...field}
                      placeholder="Enter amount"
                      type="number"
                    />
                  )}
                </Field>
                <ErrorMessage
                  name="AMOUNT"
                  component="div"
                  className="text-red-500 text-xs mt-1"
                />
              </>
            ) : (
              <>
                <Field name="QUANTITY">
                  {({ field }: any) => (
                    <Input
                      {...field}
                      placeholder="Enter quantity"
                      type="number"
                    />
                  )}
                </Field>
                <ErrorMessage
                  name="QUANTITY"
                  component="div"
                  className="text-red-500 text-xs mt-1"
                />
              </>
            )}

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
          </Form>
        </Modal>
      )}
    </Formik>
  );
}

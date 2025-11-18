import Axios from "@/utils/axios";
import { message, ModalProps, Input as AntInput, Select, Spin } from "antd";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useState, useRef } from "react";
import * as Yup from "yup";
import Modal from "../../Customized/Modal";

interface AddPublisherPackageDomainModalProps extends ModalProps {
  onSuccess: () => void;
  packageId: string;
  publisherId: string;
}

type ProductOption = {
  DOMAIN: string;
  ID?: string;
};

export default function AddPublisherPackageDomainModal({
  onSuccess,
  ...props
}: AddPublisherPackageDomainModalProps) {
  const [loading, setLoading] = useState<boolean>(false);

  const [productOptions, setProductOptions] = useState<ProductOption[]>([]);
  const [productFetching, setProductFetching] = useState<boolean>(false);

  const productSearchTimeout = useRef<NodeJS.Timeout | null>(null);

  const initialValues = {
    DOMAINS: [],
  };

  const validationSchema = Yup.object({
    DOMAINS: Yup.array()
      .of(
        Yup.string()
          .trim()
          .min(1, "Domain is required")
          .required("Domain is required")
      )
      .min(1, "At least one domain is required")
      .required("Domains are required"),
  });

  const handleSubmit = async (
    values: typeof initialValues,
    { resetForm }: any
  ) => {
    try {
      setLoading(true);
      await Axios.post("/api/admin/publisher-package/add-package-domains", {
        ...values,
        PACKAGE_ID: props.packageId,
      });
      message.success("Domains added successfully!");
      resetForm();
      setProductOptions([]);
      onSuccess();
    } catch (err: any) {
      message.error(err?.response?.data?.message ?? "Something went wrong!");
    } finally {
      setLoading(false);
    }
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
          title={<div className="flex items-center">Add Domains</div>}
          okButtonProps={{
            className: "bg-primary",
            loading,
            disabled: !isValid || !dirty,
          }}
          cancelButtonProps={{ disabled: loading }}
          onOk={() => {
            const form: any = document.getElementById(
              "create-package-transaction-form"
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
          <Form id="create-package-transaction-form">
            <div className="mb-1.5 text-16 font-medium">Domains</div>
            <Field name="DOMAINS">
              {({ field, form }: any) => (
                <Select
                  showSearch
                  placeholder="Select domain"
                  mode="multiple"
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
                  onChange={(val) => form.setFieldValue("DOMAINS", val)}
                  onSearch={(val) =>
                    handleProductSearch(val, props.publisherId)
                  }
                  filterOption={false}
                  loading={productFetching}
                  style={{ width: "100%", height: "44px" }}
                  disabled={!props.publisherId}
                />
              )}
            </Field>
            <ErrorMessage
              name="DOMAINS"
              component="div"
              className="text-red-500 text-xs mt-1"
            />
          </Form>
        </Modal>
      )}
    </Formik>
  );
}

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
import Show from "@/components/Others/Show";

const { TextArea } = AntInput;

interface CreatePackageTransactionModalProps extends ModalProps {
  onSuccess: () => void;
  packageId: string;
  publisherId: string;
  packageDetails: any;
}

type ProductOption = {
  DOMAIN: string;
  BUYING_PRICE?: number;
  EXPLICIT_BUYING_PRICE?: number;
};

export default function CreatePackageTransactionModal({
  onSuccess,
  ...props
}: CreatePackageTransactionModalProps) {
  const [loading, setLoading] = useState<boolean>(false);

  const [productOptions, setProductOptions] = useState<ProductOption[]>([]);
  const [productFetching, setProductFetching] = useState<boolean>(false);

  const productSearchTimeout = useRef<NodeJS.Timeout | null>(null);

  const initialValues = {
    DOMAIN: "",
    BUYING_PRICE: "",
    SELL_PRICE: "",
    NOTES: "",
    EXPLICIT_CONTENT: false,
  };

  const validationSchema = Yup.object({
    DOMAIN: Yup.string()
      .trim()
      .min(1, "Domain is required")
      .required("Domain is required"),
    BUYING_PRICE:
      props.packageDetails.TYPE !== "quantity"
        ? Yup.number()
            .typeError("Buying price is required")
            .required("Buying price is required")
        : Yup.mixed().notRequired(),
    SELL_PRICE: Yup.number().required("Sell price is required"),
    NOTES: Yup.string(),
  });

  const getEffectiveCost = (buyingPrice: number) => {
    if (props.packageDetails.TYPE === "amount") {
      return props.packageDetails.AMOUNT_DISCOUNT_FACTOR
        ? (props.packageDetails.AMOUNT_DISCOUNT_FACTOR * buyingPrice).toFixed(2)
        : buyingPrice;
    } else if (props.packageDetails.TYPE === "quantity") {
      return props.packageDetails.PER_QUANTITY_COST ?? buyingPrice;
    }
  };

  const handleSubmit = async (
    values: typeof initialValues,
    { resetForm }: any
  ) => {
    try {
      setLoading(true);
      await Axios.post(
        "/api/admin/publisher-package/create-package-transaction",
        {
          ...values,
          EFFECTIVE_COST: Number(getEffectiveCost(Number(values.BUYING_PRICE))),
          PACKAGE_ID: props.packageId,
        }
      );
      message.success("Transaction created successfully!");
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
          "/api/admin/publisher-package/get-package-domains",
          {
            search: value,
            packageId: props.packageId,
            page: 1,
            pageSize: 100,
          }
        );
        setProductOptions(
          resp.data?.data?.map((p: any) => ({
            DOMAIN: p.DOMAIN,
            BUYING_PRICE: p.BUYING_PRICE,
            EXPLICIT_BUYING_PRICE: p.EXPLICIT_BUYING_PRICE,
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
      enableReinitialize
    >
      {({ values, setFieldValue, isValid, dirty, resetForm }) => {
        // Memoize effective cost and profit calculations for performance and readability
        const effectiveCost =
          values.BUYING_PRICE && !isNaN(Number(values.BUYING_PRICE))
            ? Number(getEffectiveCost(Number(values.BUYING_PRICE)))
            : 0;
        const profit =
          values.BUYING_PRICE &&
          !isNaN(Number(values.BUYING_PRICE)) &&
          values.SELL_PRICE &&
          !isNaN(Number(values.SELL_PRICE))
            ? (+values.SELL_PRICE - effectiveCost).toFixed(2)
            : 0;
        const profitPercent =
          effectiveCost && profit
            ? Math.round((+profit / effectiveCost) * 100)
            : 0;

        return (
          <Modal
            {...props}
            title={
              <div className="flex items-center">
                Create Package Transactions
              </div>
            }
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
              <div className="mb-1.5 text-16 font-medium flex justify-between">
                <div>Domain</div>
                <div>
                  <Field name="DOMAIN">
                    {({ form }: any) => (
                      <Switch
                        checked={values.EXPLICIT_CONTENT}
                        onChange={(checked) => {
                          form.setFieldValue("EXPLICIT_CONTENT", checked);
                          // Update BUYING_PRICE based on EXPLICIT_CONTENT and selected DOMAIN
                          const data = productOptions.find(
                            (p) => p.DOMAIN === values.DOMAIN
                          );
                          form.setFieldValue(
                            "BUYING_PRICE",
                            checked
                              ? Number(data?.EXPLICIT_BUYING_PRICE) || ""
                              : Number(data?.BUYING_PRICE) || ""
                          );
                        }}
                        size="small"
                        style={{
                          backgroundColor: values.EXPLICIT_CONTENT
                            ? "#2563eb"
                            : "#d1d5db",
                        }}
                      />
                    )}
                  </Field>
                  <span className="text-14 ml-2">
                    {values.EXPLICIT_CONTENT
                      ? "Explicit Content"
                      : "Standard Content"}
                  </span>
                </div>
              </div>
              <Field name="DOMAIN">
                {({ field, form }: any) => (
                  <Select
                    showSearch
                    placeholder="Select domain"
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
                    onChange={(val) => {
                      const data = productOptions.find((p) => p.DOMAIN === val);
                      form.setFieldValue("DOMAIN", val);
                      form.setFieldValue(
                        "BUYING_PRICE",
                        values?.EXPLICIT_CONTENT
                          ? Number(data?.EXPLICIT_BUYING_PRICE) || ""
                          : Number(data?.BUYING_PRICE) || ""
                      );
                    }}
                    onSearch={(val) =>
                      handleProductSearch(val, props.publisherId)
                    }
                    filterOption={false}
                    loading={productFetching}
                    style={{ width: "100%", height: "44px" }}
                    disabled={!props.publisherId}
                    allowClear
                  />
                )}
              </Field>
              <ErrorMessage
                name="DOMAIN"
                component="div"
                className="text-red-500 text-xs mt-1"
              />

              <Show IF={props.packageDetails.TYPE !== "quantity"}>
                <>
                  <div className="mt-4 mb-1.5 text-16 font-medium">
                    Buying Price
                  </div>
                  <Field name="BUYING_PRICE">
                    {({ field }: any) => (
                      <Input
                        {...field}
                        value={values.BUYING_PRICE}
                        placeholder="Enter buying price"
                        type="number"
                      />
                    )}
                  </Field>
                  <ErrorMessage
                    name="BUYING_PRICE"
                    component="div"
                    className="text-red-500 text-xs mt-1"
                  />
                </>
              </Show>

              <div className="mt-4 mb-1.5 text-16 font-medium">Sell Price</div>
              <Field name="SELL_PRICE">
                {({ field }: any) => (
                  <Input
                    {...field}
                    placeholder="Enter sell price"
                    type="number"
                  />
                )}
              </Field>
              <ErrorMessage
                name="SELL_PRICE"
                component="div"
                className="text-red-500 text-xs mt-1"
              />

              <div className="mt-4 font-medium flex bg-gray-100 p-3 rounded-md justify-between">
                <div>
                  <span>Effective Cost:</span>
                  <span className="ml-1 font-medium">{effectiveCost}</span>
                </div>
                <div>
                  <span>Profit:</span>
                  <span className="ml-1 font-medium">{profit} EUR</span>
                </div>
                <div>
                  <span>Profit(%):</span>
                  <span className="ml-1 font-medium">{profitPercent}</span>
                  <span>%</span>
                </div>
              </div>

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
        );
      }}
    </Formik>
  );
}

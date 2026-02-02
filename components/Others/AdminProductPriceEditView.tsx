import React, { useEffect, useState } from "react";
import { SaveIcon, SettingsIcon } from "../Icons";
import Input from "../Customized/Input";
import { ErrorMessage, Form, Formik } from "formik";
import Spinner from "@/components/Customized/Spinner";
import Axios from "@/utils/axios";
import { Alert, Divider, message } from "antd";
import * as Yup from "yup";
import styled from "styled-components";
import { IProduct } from "@/types/product";
import { formatNumber } from "@/utils/functions";
import Show from "./Show";
import { cn } from "@/utils/cn";
import { Link } from "@/i18n/routing";
import Button from "../Customized/Button";

const GreenInputWrapper = styled.div`
  .ant-input {
    color: #4ade80;
  }
`;

function removeEmptyStrings<T>(obj: T): T {
  if (Array.isArray(obj)) {
    return obj.map((item) => removeEmptyStrings(item)) as unknown as T;
  } else if (obj && typeof obj === "object") {
    return Object.fromEntries(
      Object.entries(obj as Record<string, unknown>).map(([key, value]) => [
        key,
        removeEmptyStrings(value),
      ])
    ) as T;
  } else {
    return (obj === "" ? null : obj) as T;
  }
}

const Schema = Yup.object({
  PRICE: Yup.number().required("This field is mandatory"),
  SALE: Yup.number()
    .typeError("Must be a number")
    .nullable()
    .transform((value, originalValue) =>
      String(originalValue).trim() === "" ? null : value
    ),
  EK: Yup.number()
    .typeError("Must be a number")
    .nullable()
    .transform((value, originalValue) =>
      String(originalValue).trim() === "" ? null : value
    ),
  EXPLICIT_PRICE: Yup.number()
    .typeError("Must be a number")
    .nullable()
    .transform((value, originalValue) =>
      String(originalValue).trim() === "" ? null : value
    ),

  EXPLICIT_SALE: Yup.number()
    .typeError("Must be a number")
    .nullable()
    .transform((value, originalValue) =>
      String(originalValue).trim() === "" ? null : value
    ),
});

const AdminProductPriceEditView: React.FC<{
  product: IProduct;
  domain: string;
  onProductUpdate: (product: IProduct) => void;
}> = ({ product, domain, onProductUpdate }) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [competitors, setCompetitors] = useState<any[]>([]);
  const [publishers, setPublishers] = useState<any[]>([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [comRes, pubRes] = await Promise.all([
        Axios.post("/api/admin/portfolio/domain/get-competitors-data", {
          domain,
        }),
        Axios.post("/api/admin/product-management/get-publishers", {
          domain,
          page: 1,
          limit: 100,
        }),
      ]);

      setPublishers(pubRes.data.data);
      setCompetitors(comRes.data?.COMPETITOR_PRICES);
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const getDiscountedPrice = (price: number | undefined, sale: number) => {
    if (!price || !sale) return price; // no discount applied
    const discountAmount = (price * sale) / 100;
    return +(price - discountAmount).toFixed(2); // keep 2 decimal places
  };

  useEffect(() => {
    if (loading) {
      fetchData();
    }
  }, [loading]);

  return (
    <Formik
      initialValues={{
        PRICE: product?.PRICE,
        SALE: product?.SALE,
        EXPLICIT_PRICE: product?.EXPLICIT_PRICE,
        EXPLICIT_SALE: product?.EXPLICIT_SALE,
      }}
      validationSchema={Schema}
      enableReinitialize={true}
      onSubmit={async (values, { setSubmitting }) => {
        try {
          const cleanedValues = removeEmptyStrings(values);
          const { data } = await Axios.post(
            "/api/admin/product-management/update-product",
            {
              domain,
              dataToBeUpdated: cleanedValues,
            }
          );
          onProductUpdate(data?.data);
          await fetchData();
          message.success(`Price updated!`);
        } catch (error: any) {
          return message.error(error.message);
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {({ values, handleChange, isSubmitting }) => (
        <Form>
          <div className="flex flex-col self-stretch bg-white rounded-xl border border-gray-200  shadow-sm ">
            <div className="flex flex-col px-6 pt-6 pb-3 w-full whitespace-nowrap border-b">
              <div className="flex gap-1 max-md:flex-wrap">
                <div className="flex-1 my-auto text-lg font-semibold leading-7 text-gray-900">
                  Pricing
                </div>
                <div className="flex flex-col justify-center">
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={isSubmitting}
                    className="h-[36px] w-[140px]"
                    icon={
                      !isSubmitting ? (
                        <SaveIcon className="w-4 stroke-white" />
                      ) : undefined
                    }
                    size="small"
                  >
                    Save changes
                  </Button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 p-6 gap-6">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="PRICE"
                  className="font-medium text-sm text-gray-400"
                >
                  Sell Price
                </label>
                <Input
                  size="large"
                  id="PRICE"
                  name="PRICE"
                  value={values?.PRICE}
                  onChange={handleChange}
                />
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{m}</div>
                  )}
                  name="PRICE"
                  component="div"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="SALE"
                  className="font-medium text-sm text-gray-400"
                >
                  Discount % (Daily Deals)
                </label>
                <GreenInputWrapper>
                  <Input
                    size="large"
                    id="SALE"
                    value={values?.SALE}
                    onChange={handleChange}
                    suffix={
                      <div className="text-content">
                        <span className="text-gray-400">Discounted Price:</span>{" "}
                        {getDiscountedPrice(values?.PRICE, values?.SALE)}
                      </div>
                    }
                  />
                </GreenInputWrapper>
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{m}</div>
                  )}
                  name="SALE"
                  component="div"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="EXPLICIT_PRICE"
                  className="font-medium text-sm text-gray-400"
                >
                  Sell Price Explicit
                </label>
                <Input
                  size="large"
                  id="EXPLICIT_PRICE"
                  name="EXPLICIT_PRICE"
                  value={values?.EXPLICIT_PRICE}
                  onChange={handleChange}
                />
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{m}</div>
                  )}
                  name="EXPLICIT_PRICE"
                  component="div"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="EXPLICIT_SALE"
                  className="font-medium text-sm text-gray-400"
                >
                  Discount Explicit % (Daily Deals)
                </label>
                <GreenInputWrapper>
                  <Input
                    size="large"
                    id="EXPLICIT_SALE"
                    value={values?.EXPLICIT_SALE}
                    onChange={handleChange}
                    suffix={
                      <div className="text-content">
                        <span className="text-gray-400">Discounted Price:</span>{" "}
                        {getDiscountedPrice(
                          values?.EXPLICIT_PRICE,
                          values?.EXPLICIT_SALE
                        )}
                      </div>
                    }
                  />
                </GreenInputWrapper>
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{m}</div>
                  )}
                  name="EXPLICIT_SALE"
                  component="div"
                />
              </div>

              <Show IF={loading}>
                <div className="col-span-4 h-[200px] flex justify-center items-center">
                  <Spinner />
                </div>
              </Show>

              {/* No publisher offers: show product buying price (EK) if it exists, else show warning */}
              <Show IF={!loading && !!!publishers.length}>
                <div className="col-span-4 flex flex-col gap-3">
                  {product?.EK != null ? (
                    <>
                      <Alert
                        message="This product is not linked to any publisher offers. Buying price below is from the product."
                        type="info"
                        showIcon
                      />
                      <div className="mt-10">
                        <div className="relative overflow-x-auto">
                          <table className="w-full text-sm text-left border">
                            <thead className="text-xs text-[#475467] border-b whitespace-nowrap">
                              <tr>
                                <th scope="col" className="px-6 py-3 font-normal">
                                  Buying Price (Product)
                                </th>
                                <th scope="col" className="px-6 py-3 font-normal">
                                  Sell Price
                                </th>
                                <th scope="col" className="px-6 py-3 font-normal">
                                  Profit
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr className="bg-white border-b">
                                <td className="px-6 py-2 whitespace-nowrap">
                                  {formatNumber(Number(product.EK), "en")} €
                                </td>
                                <td className="px-6 py-2 whitespace-nowrap">
                                  {product?.PRICE != null
                                    ? `${formatNumber(Number(product.PRICE), "en")} €`
                                    : "-"}
                                </td>
                                <td
                                  className={cn("px-6 py-2 whitespace-nowrap", {
                                    "text-[#34A853]":
                                      product?.PRICE != null &&
                                      product?.EK != null &&
                                      product.PRICE - Number(product.EK) > 0,
                                    "text-[#EF4444]":
                                      product?.PRICE != null &&
                                      product?.EK != null &&
                                      product.PRICE - Number(product.EK) < 0,
                                  })}
                                >
                                  {product?.PRICE != null && product?.EK != null
                                    ? `${formatNumber(
                                        product.PRICE - Number(product.EK),
                                        "en"
                                      )} €`
                                    : "-"}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </>
                  ) : (
                    <Alert
                      message="There is no buying price data available for this product as it is not linked to any publisher offers."
                      type="warning"
                      showIcon
                    />
                  )}
                </div>
              </Show>

              <Show IF={!loading && !!publishers.length}>
                <div className="col-span-4 mt-10">
                  <div className="relative overflow-x-auto">
                    <table className="w-full text-sm text-left border">
                      <thead className="text-xs text-[#475467] border-b whitespace-nowrap">
                        <tr>
                          <th scope="col" className="px-6 py-3 font-normal">
                            Publisher
                          </th>
                          <th scope="col" className="px-6 py-3 font-normal">
                            Buying Price
                          </th>
                          <th scope="col" className="px-6 py-3 font-normal">
                            Explicit Buying Price
                          </th>
                          <th scope="col" className="px-6 py-3 font-normal">
                            Profit
                          </th>
                          <th scope="col" className="px-6 py-3 font-normal">
                            Explicit Profit
                          </th>
                          <th
                            scope="col"
                            className="px-6 py-3 font-normal"
                          ></th>
                        </tr>
                      </thead>

                      <tbody>
                        {publishers.map((item, i) => (
                          <tr
                            key={item.PUBLISHER_OFFER_ID}
                            className="bg-white border-b"
                          >
                            {/* Publisher Name */}
                            <td className="px-6 py-2 whitespace-nowrap">
                              {item.COMPANY_NAME ?? "-"}
                            </td>

                            {/* Buying Price (Editable) */}
                            <td className="px-6 py-2 whitespace-nowrap">
                              {item.BUYING_PRICE}
                            </td>

                            {/* Explicit Buying Price (Editable) */}
                            <td className="px-6 py-2 whitespace-nowrap">
                              {item.EXPLICIT_BUYING_PRICE}
                            </td>

                            {/* Profit (Read-only) */}
                            <td
                              className={cn("px-6 py-2 whitespace-nowrap", {
                                "text-[#34A853]": item.PROFIT > 0,
                                "text-[#EF4444]": item.PROFIT < 0,
                              })}
                            >
                              {item.PROFIT
                                ? `${formatNumber(item.PROFIT, "en")} €`
                                : "-"}
                            </td>

                            {/* Explicit Profit (Read-only) */}
                            <td
                              className={cn("px-6 py-2 whitespace-nowrap", {
                                "text-[#34A853]": item.EXPLICIT_PROFIT > 0,
                                "text-[#EF4444]": item.EXPLICIT_PROFIT < 0,
                              })}
                            >
                              {item.EXPLICIT_PROFIT
                                ? `${formatNumber(
                                    item.EXPLICIT_PROFIT,
                                    "en"
                                  )} €`
                                : "-"}
                            </td>

                            <td className="px-6 py-2 whitespace-nowrap">
                              <Link
                                href={`/admin/publishers/${item.PUBLISHER_ID}`}
                              >
                                <SettingsIcon className="w-5 stroke-[2px] stroke-gray-500 hover:stroke-gray-700" />
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </Show>

              <Show IF={!!competitors.length}>
                <div className="col-span-4 mt-10">
                  <Divider orientation="left" orientationMargin="0">
                    Competitors Prices
                  </Divider>
                  <div className="flex gap-8 flex-wrap">
                    {competitors?.map((item, i) => {
                      return (
                        <div key={i} className="flex flex-col gap-1.5">
                          <div className="font-medium text-sm text-gray-400">
                            {item?.COMPETITOR}
                          </div>
                          <div className="">{item?.PRICE}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Show>
            </div>
          </div>
        </Form>
      )}
    </Formik>
  );
};

export default AdminProductPriceEditView;

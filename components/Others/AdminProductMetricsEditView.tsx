import React from "react";
import { SaveIcon } from "../Icons";
import Input from "../Customized/Input";
import { ErrorMessage, Form, Formik } from "formik";
import Axios from "@/utils/axios";
import { Checkbox, message } from "antd";
import * as Yup from "yup";
import Select from "../Customized/Select";
import { LanguagesFilter } from "@/data/languages";
import categoryTagsOptions from "@/data/category-tags-options";
import { IProduct } from "@/types/product";
import Button from "../Customized/Button";
import { Countries } from "@/data/countries";

const Schema = Yup.object({
  DA: Yup.number()
    .typeError("Must be a number")
    .required("This field is mandatory"),
  DR: Yup.number()
    .typeError("Must be a number")
    .required("This field is mandatory"),
  SI: Yup.number().typeError("Must be a number").nullable(),
  RL_RATIO: Yup.number().typeError("Must be a number").nullable(),
  RD: Yup.number().typeError("Must be a number").nullable(),
  LD: Yup.number().typeError("Must be a number").nullable(),
  TF: Yup.number().typeError("Must be a number").nullable(),
  LINK_TYPE: Yup.string().oneOf(["NOFOLLOW", "DOFOLLOW", "N/A"]).nullable(),
  LANGUAGE: Yup.string().required("This field is mandatory"),
  COUNTRY: Yup.string().required("This field is mandatory"),
  NEW_CATEGORIES: Yup.string()
    .nullable()
    .test(
      "is-not-empty",
      "This field is mandatory",
      (val: string | null | undefined) => !!val && val.trim().length > 0
    ),

  NEW_TAGS: Yup.string()
    .nullable()
    .test(
      "is-not-empty",
      "This field is mandatory",
      (val: string | null | undefined) => !!val && val.trim().length > 0
    ),

  EXPLICIT_SUBJECTS_TEMP: Yup.string().nullable(),
  EXPLICIT_CONTENT_TEMP: Yup.string().nullable(),
});

const AdminProductMetricsEditView: React.FC<{
  product: IProduct;
  domain: string;
  onProductUpdate: (product: IProduct) => void;
}> = ({ product, domain, onProductUpdate }) => {
  return (
    <Formik
      initialValues={{
        DR: product?.DR,
        DA: product?.DA,
        SI: product?.SI,
        RL_RATIO: product?.RL_RATIO,
        LD: product?.LD,
        RD: product?.RD,
        TF: product?.TF,
        LINK_TYPE: product?.LINK_TYPE,
        LANGUAGE: product?.LANGUAGE,
        COUNTRY: product?.COUNTRY,
        NEW_CATEGORIES: product?.NEW_CATEGORIES,
        NEW_TAGS: product?.NEW_TAGS,
        EXPLICIT_SUBJECTS_TEMP: product?.EXPLICIT_SUBJECTS_TEMP,
        EXPLICIT_CONTENT_TEMP: product?.EXPLICIT_CONTENT_TEMP,
      }}
      validationSchema={Schema}
      enableReinitialize={true}
      onSubmit={async (values, { setSubmitting, setErrors }) => {
        try {
          const { data } = await Axios.post(
            "/api/admin/product-management/update-product",
            {
              domain,
              dataToBeUpdated: values,
            }
          );
          onProductUpdate(data?.data);
          message.success(`Metrics saved!`);
        } catch (error: any) {
          return message.error(
            error.response?.data?.message ||
              error.message ||
              "An error occurred"
          );
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {({
        values,
        handleChange,
        setFieldValue,
        isSubmitting,
        errors,
        isValid,
        dirty,
      }) => {
        return (
          <Form>
            <div className="flex flex-col self-stretch bg-white rounded-xl border border-gray-200 shadow-sm ">
              <div className="flex flex-col px-6 pt-6 pb-3 w-full whitespace-nowrap border-b">
                <div className="flex gap-1 max-md:flex-wrap">
                  <div className="flex-1 my-auto text-lg font-semibold leading-7 text-gray-900">
                    Metrics
                  </div>
                  <div className="flex gap-6 justify-center">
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
                    htmlFor="DR"
                    className="font-medium text-sm text-gray-400"
                  >
                    DR (Domain Rating)
                  </label>
                  <Input
                    size="large"
                    id="DR"
                    name="DR"
                    value={values?.DR}
                    onChange={handleChange}
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="DR"
                    component="div"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="DA"
                    className="font-medium text-sm text-gray-400"
                  >
                    DA (Domain Authority)
                  </label>

                  <Input
                    size="large"
                    id="DA"
                    name="DA"
                    value={values?.DA}
                    onChange={handleChange}
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="DA"
                    component="div"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="SI"
                    className="font-medium text-sm text-gray-400"
                  >
                    SI (Sistrix)
                  </label>
                  <Input
                    size="large"
                    id="SI"
                    name="SI"
                    value={values?.SI}
                    onChange={handleChange}
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="SI"
                    component="div"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="TF"
                    className="font-medium text-sm text-gray-400"
                  >
                    Trustflow
                  </label>

                  <Input
                    size="large"
                    id="TF"
                    name="TF"
                    value={values?.TF}
                    onChange={handleChange}
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="TF"
                    component="div"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="RD"
                    className="font-medium text-sm text-gray-400"
                  >
                    Reffering Domains
                  </label>

                  <Input
                    size="large"
                    id="RD"
                    name="RD"
                    value={values?.RD}
                    onChange={handleChange}
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="RD"
                    component="div"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="LD"
                    className="font-medium text-sm text-gray-400"
                  >
                    Linked Domains
                  </label>

                  <Input
                    size="large"
                    id="LD"
                    name="LD"
                    value={values?.LD}
                    onChange={handleChange}
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="LD"
                    component="div"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="RL_RATIO"
                    className="font-medium text-sm text-gray-400"
                  >
                    R/L Ratio
                  </label>

                  <Input
                    size="large"
                    id="RL_RATIO"
                    name="RL_RATIO"
                    value={values?.RL_RATIO}
                    onChange={handleChange}
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="RL_RATIO"
                    component="div"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="LINK_TYPE"
                    className="font-medium text-sm text-gray-400"
                  >
                    Link Type
                  </label>

                  <Select
                    id="LINK_TYPE"
                    placeholder="Enter discount"
                    value={values?.LINK_TYPE ?? "N/A"}
                    className="min-h-[44px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
                    onChange={(val) => setFieldValue("LINK_TYPE", val)}
                    options={["NOFOLLOW", "DOFOLLOW"].map((i) => ({
                      value: i,
                      label: i,
                    }))}
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="LINK_TYPE"
                    component="div"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="LANGUAGE"
                    className="font-medium text-sm text-gray-400"
                  >
                    Language
                  </label>

                  <Select
                    id="LANGUAGE"
                    value={values?.LANGUAGE}
                    onChange={(value) => setFieldValue("LANGUAGE", value)}
                    size="large"
                    options={LanguagesFilter.map((l) => ({
                      value: l.toUpperCase(),
                      label: l.toUpperCase(),
                    }))}
                    showSearch
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="LANGUAGE"
                    component="div"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="COUNTRY"
                    className="font-medium text-sm text-gray-400"
                  >
                    Country
                  </label>

                  <Select
                    id="COUNTRY"
                    value={values?.COUNTRY}
                    onChange={(value) => setFieldValue("COUNTRY", value)}
                    size="large"
                    options={Countries.map((c) => ({
                      value: c.country_name,
                      label: c.country_name,
                    }))}
                    showSearch
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="COUNTRY"
                    component="div"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 p-6 gap-6">
                <div className="flex flex-col gap-1.5">
                  <div className="mb-1.5 flex justify-between">
                    <label htmlFor="EXPLICIT_SUBJECTS_TEMP">
                      <Checkbox
                        checked={values?.EXPLICIT_CONTENT_TEMP === "YES"}
                        className="font-medium text-sm text-gray-400"
                        onChange={(e) =>
                          setFieldValue(
                            "EXPLICIT_CONTENT_TEMP",
                            e.target.checked ? "YES" : null
                          )
                        }
                      >
                        Accept Explicit Topics
                      </Checkbox>
                    </label>
                  </div>
                  <Select
                    mode="multiple"
                    id="EXPLICIT_SUBJECTS_TEMP"
                    allowClear
                    size="large"
                    placeholder="Select explicit topics"
                    disabled={values?.EXPLICIT_CONTENT_TEMP !== "YES"}
                    value={
                      values.EXPLICIT_SUBJECTS_TEMP
                        ? values.EXPLICIT_SUBJECTS_TEMP.split(", ").filter(
                            Boolean
                          )
                        : []
                    }
                    onChange={(selectedValues) =>
                      setFieldValue(
                        "EXPLICIT_SUBJECTS_TEMP",
                        // @ts-ignore
                        selectedValues.join(", ")
                      )
                    }
                    options={[
                      "Gambling/Casino",
                      "CBD/Cannabis",
                      "Crypto/Forex",
                      "Adult/Dating",
                      "Tobacco/Vape",
                    ].map((c) => ({
                      value: c,
                      label: c,
                    }))}
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="EXPLICIT_SUBJECTS_TEMP"
                    component="div"
                    className="text-14 p-1 text-red-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="NEW_CATEGORIES"
                    className="font-medium text-sm text-gray-400"
                  >
                    Category
                  </label>

                  <Select
                    mode="multiple"
                    allowClear
                    id="NEW_CATEGORIES"
                    value={values?.NEW_CATEGORIES?.split(",").map(
                      (value: string) => value.trim()
                    )}
                    size="large"
                    onChange={(value) =>
                      // @ts-ignore
                      setFieldValue("NEW_CATEGORIES", value.join(", "))
                    }
                    options={categoryTagsOptions.map((c) => ({
                      value: c,
                      label: c,
                    }))}
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="NEW_CATEGORIES"
                    component="div"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="NEW_TAGS"
                    className="font-medium text-sm text-gray-400"
                  >
                    Tags
                  </label>

                  <Select
                    mode="multiple"
                    allowClear
                    id="NEW_TAGS"
                    value={values?.NEW_TAGS?.split(",").map((value: string) =>
                      value.trim()
                    )}
                    size="large"
                    onChange={(value) =>
                      // @ts-ignore
                      setFieldValue("NEW_TAGS", value.join(", "))
                    }
                    options={categoryTagsOptions.map((c) => ({
                      value: c,
                      label: c,
                    }))}
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="NEW_TAGS"
                    component="div"
                  />
                </div>
              </div>
            </div>
          </Form>
        );
      }}
    </Formik>
  );
};

export default AdminProductMetricsEditView;

import React from "react";
import { SaveIcon } from "../Icons";
import Input from "../Customized/Input";
import Switch from "../Customized/Switch";
import { ErrorMessage, Form, Formik } from "formik";
import Axios from "@/utils/axios";
import { message } from "antd";
import * as Yup from "yup";
import { IProduct } from "@/types/product";
import Button from "../Customized/Button";
const { TextArea } = Input;

const Schema = Yup.object({
  AVAILABLE: Yup.boolean(),
  PRODUCT_NOTE_ENGLISH: Yup.string()
    .nullable()
    .test("valid-lines", "Each line must have text", (value) => {
      if (!value) return true; // allow empty
      return value.split("\n").every((line) => line.trim().length > 0);
    }),
  PRODUCT_NOTE_GERMAN: Yup.string()
    .nullable()
    .test("valid-lines", "Each line must have text", (value) => {
      if (!value) return true; // allow empty
      return value.split("\n").every((line) => line.trim().length > 0);
    }),
});

const AdminProductEditView: React.FC<{
  product: IProduct;
  domain: string;
  onProductUpdate: (product: IProduct) => void;
}> = ({ product, domain, onProductUpdate }) => {
  return (
    <Formik
      initialValues={{
        AVAILABLE: product?.AVAILABLE,
        PRODUCT_NOTE_ENGLISH: product?.PRODUCT_NOTE_ENGLISH?.join?.("\n") || "",
        PRODUCT_NOTE_GERMAN: product?.PRODUCT_NOTE_GERMAN?.join?.("\n") || "",
      }}
      validationSchema={Schema}
      enableReinitialize={true}
      onSubmit={async (values, { setSubmitting }) => {
        const dataToBeUpdated = {
          ...values,
          PRODUCT_NOTE_ENGLISH: values.PRODUCT_NOTE_ENGLISH
            ? values.PRODUCT_NOTE_ENGLISH.split("\n")
                .map((line) => line.trim())
                .filter(Boolean)
            : [],
          PRODUCT_NOTE_GERMAN: values.PRODUCT_NOTE_GERMAN
            ? values.PRODUCT_NOTE_GERMAN.split("\n")
                .map((line) => line.trim())
                .filter(Boolean)
            : [],
        };

        try {
          const { data } = await Axios.post(
            "/api/admin/product-management/update-product",
            {
              domain,
              dataToBeUpdated,
            }
          );
          message.success(`Product updated!`);
          onProductUpdate(data?.data);
        } catch (error: any) {
          return message.error(error.message);
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {({ values, handleChange, isSubmitting, setFieldValue }) => (
        <Form>
          <div className="flex flex-col self-stretch bg-white rounded-xl border border-gray-200 shadow-sm ">
            <div className="flex flex-col px-6 pt-6 pb-3 w-full whitespace-nowrap border-b">
              <div className="flex gap-1 max-md:flex-wrap">
                <div className="flex-1 my-auto text-lg font-semibold leading-7 text-gray-900">
                  Product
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
            <div className="flex flex-col gap-6 p-6">
              {/* Status toggle */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2 mt-1">
                  <Switch
                    size="small"
                    checked={values?.AVAILABLE}
                    onChange={(val) => setFieldValue("AVAILABLE", val)}
                  />
                  <span className="text-sm font-medium">
                    Status:{" "}
                    {product?.AVAILABLE ? (
                      <span className="text-green-600 font-semibold">
                        Active
                      </span>
                    ) : (
                      <span className="text-red-600 font-semibold">
                        Inactive
                      </span>
                    )}
                  </span>
                </div>

                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{m}</div>
                  )}
                  name="AVAILABLE"
                  component="div"
                />
              </div>

              <div className="text-xs text-gray-500 mt-5 flex gap-1">
                <div>⚠️</div>
                <div>
                  <span className="font-bold">Warning:</span> Please write
                  grammatically and stylistically correct, and pay attention to
                  proper formatting. <br /> Product notes will be displayed to
                  the customer. Also provide both English and German version.
                </div>
              </div>

              <div className="flex gap-8">
                {/* PRODUCT_NOTE_ENGLISH*/}
                <div className="flex flex-col gap-1.5 w-full">
                  <label
                    htmlFor="PRODUCT_NOTE_ENGLISH"
                    className="font-medium text-gray-400 text-sm flex gap-8 items-center"
                  >
                    <span>Product Notes (English)</span>
                    <span className="text-xs font-normal text-gray-400">
                      *Each line will be treated as a separate note
                    </span>
                  </label>
                  <TextArea
                    size="large"
                    id="PRODUCT_NOTE_ENGLISH"
                    name="PRODUCT_NOTE_ENGLISH"
                    rows={4}
                    value={values?.PRODUCT_NOTE_ENGLISH}
                    onChange={handleChange}
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="PRODUCT_NOTE_ENGLISH"
                    component="div"
                  />
                </div>

                {/* PRODUCT_NOTE_GERMAN*/}
                <div className="flex flex-col gap-1.5 w-full">
                  <label
                    htmlFor="PRODUCT_NOTE_GERMAN"
                    className="font-medium text-gray-400 text-sm flex gap-8 items-center"
                  >
                    <span>Product Notes (German)</span>
                    <span className="text-xs font-normal text-gray-400">
                      *Each line will be treated as a separate note
                    </span>
                  </label>
                  <TextArea
                    size="large"
                    id="PRODUCT_NOTE_GERMAN"
                    name="PRODUCT_NOTE_GERMAN"
                    rows={4}
                    value={values?.PRODUCT_NOTE_GERMAN}
                    onChange={handleChange}
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="PRODUCT_NOTE_GERMAN"
                    component="div"
                  />
                </div>
              </div>
            </div>
          </div>
        </Form>
      )}
    </Formik>
  );
};

export default AdminProductEditView;

import Modal from "@/components/Customized/Modal";
import { IBatchProduct } from "@/types/portfolio";
import { ModalProps, Select, message } from "antd";
import React, { useEffect, useRef, useState } from "react";
import { Inter } from "next/font/google";
import { capitalizeFirstLetter } from "@/utils/functions";
import { Currencies } from "@/data/currencies";
import { Field, Form, Formik } from "formik";
import Input from "@/components/Customized/Input";
import { IAB_Categories } from "@/data/iab-cats";
import Axios from "@/utils/axios";
import { LanguagesFilter } from "@/data/languages";

const inter = Inter({ subsets: ["latin"] });

interface SingleEditModalProps extends ModalProps {
  batchProduct: IBatchProduct;
  onDone: () => void;
}

const formItems = [
  { name: "DOMAIN", type: "text" },
  { name: "BUYING_PRICE", type: "number" },
  { name: "EXPLICIT_BUYING_PRICE", type: "number" },
  {
    name: "BUYING_PRICE_CURRENCY",
    type: "select",
    options: Currencies.map((c) => ({ value: c.code })),
  },
  { name: "SELLING_PRICE", type: "number" },
  {
    name: "ADVERTISING_LABELLING",
    type: "select",
    options: ["YES", "NO", "OPTIONAL", "N/A"].map((i) => ({ value: i })),
  },
  {
    name: "LINK_TYPE",
    type: "select",
    options: ["DOFOLLOW", "NOFOLLOW", "N/A"].map((i) => ({ value: i })),
  },
  {
    name: "IS_RESELLER",
    type: "select",
    options: [
      {
        label: "YES",
        value: true,
      },
      {
        label: "NO",
        value: false,
      },
    ],
  },
  { name: "CONTACT_FNAME", type: "text" },
  { name: "CONTACT_LNAME", type: "text" },
  { name: "COMPANY_NAME", type: "text" },
  {
    name: "LANGUAGE",
    type: "select",
    options: LanguagesFilter?.map((l) => ({ value: l?.toUpperCase() })),
  },
  { name: "DELIVERY_DAYS", type: "text" },
  { name: "GUARANTEED_ONLINE_FOR", type: "text" },
  {
    name: "EXPLICIT_CONTENT",
    type: "select",
    options: ["YES", "NO", "N/A"].map((i) => ({ value: i })),
  },
  {
    name: "IS_OWNER",
    type: "select",
    options: [
      {
        label: "YES",
        value: true,
      },
      {
        label: "NO",
        value: false,
      },
    ],
  },

  { name: "DISCOUNTS", type: "textarea" },
  { name: "EMAILS", type: "textarea" },
  { name: "PHONES", type: "textarea" },
  { name: "NOTES", type: "textarea" },
  { name: "EXPLICIT_SUBJECTS", type: "textarea" },
  { name: "EXPLICIT_CONTENT_SURCHARGE", type: "textarea" },
  {
    name: "CATEGORIES",
    type: "multiselect",
    options: IAB_Categories?.map((c) => ({ label: c, value: c })),
  },
  {
    name: "TAGS",
    type: "multiselect",
    options: IAB_Categories?.map((c) => ({ label: c, value: c })),
  },
];

export default function SingleEditModal({
  batchProduct,
  onDone,
  ...props
}: SingleEditModalProps) {
  const formikForm = useRef(null) as any;

  const [submitting, setSubmitting] = useState(false);

  const getComponent = (
    item: any,
    index: number,
    setFieldValue: any,
    values: any,
  ) => {
    if (item.type === "select") {
      return (
        <Select
          options={item.options}
          value={values[item.name]}
          onChange={(val: any) => {
            setFieldValue(item.name, val);
          }}
          className="w-full h-[44px] text-14"
        />
      );
    }

    if (item.type === "textarea") {
      return (
        <Field
          type={item.type}
          as={Input.TextArea}
          key={index}
          name={item.name}
          value={values[item.name]}
          className="text-14"
          rows={4}
        />
      );
    }

    if (item.type === "multiselect") {
      return (
        <Select
          mode="multiple"
          value={values[item.name]}
          onChange={(val) => setFieldValue(item.name, val)}
          className="w-full"
          options={item.options}
        />
      );
    }

    return (
      <Field
        type={item.type}
        as={Input}
        key={index}
        name={item.name}
        className="text-14"
      />
    );
  };

  const handleSubmit = async () => {
    let updatedData = formikForm.current?.values;

    // delete extra columns
    delete updatedData?.CHECKED;
    delete updatedData?.DUPLICATE_DATA;
    delete updatedData?.MISSING_INFO;
    delete updatedData?.AVERAGE_DELIVERY_DAYS;
    delete updatedData?.BUYING_PRICE_EUR_CONVERTED;

    let emailsArray = updatedData.EMAILS?.split("\n")
      .map((i: any) => i?.trim())
      .filter((i: any) => i.length > 0 && i?.includes("@"));
    updatedData.EMAILS = emailsArray;

    let phonesArray = updatedData.PHONES?.split("\n")
      .map((i: any) => i?.trim())
      .filter((i: any) => i.length > 0);
    updatedData.PHONES = phonesArray;

    updatedData.CATEGORIES = updatedData.CATEGORIES?.join(", ");
    updatedData.TAGS = updatedData.TAGS?.join(", ");

    let resp = await Axios.post("/api/admin/portfolio/update-batch-product", {
      ID: batchProduct.ID,
      BATCH_ID: batchProduct.BATCH_ID,
      ...updatedData,
    });

    if (!!resp.data?.error) {
      return message.error("Something went wrong!");
    }

    message.success("Product updated successful!");
    setSubmitting(false);
    onDone();
  };

  useEffect(() => {
    if (submitting) {
      formikForm.current?.handleSubmit();
    }
  }, [submitting]);

  return (
    <Modal
      {...props}
      width={700}
      className={inter.className}
      styles={{
        body: {
          paddingTop: 15,
          paddingBottom: 15,
        },
      }}
      okButtonProps={{
        className: "bg-primary",
        loading: submitting,
      }}
      okText="Save"
      cancelText="Back"
      onOk={() => setSubmitting(true)}
      title={
        <>
          <div className="text-18 text-[#101828] font-semibold">
            Edit Batch Product
          </div>
          <div className="mt-1 text-14 leading-20 font-normal text-[#475467]">
            This action is irreversible.
            <br />
            Any change to Domain will auto-update following: Metrics,
            Categories, Tags, Language, Country, & Selling Price. Note that
            it'll override any changes to these fields made during along with
            domain change.
          </div>
        </>
      }
    >
      <Formik
        initialValues={{
          ...batchProduct,
          EMAILS: batchProduct.EMAILS?.length
            ? batchProduct.EMAILS.join("\n")
            : "",
          PHONES: batchProduct.PHONES?.length
            ? batchProduct.PHONES.join("\n")
            : "",
          CATEGORIES: batchProduct.CATEGORIES?.length
            ? batchProduct.CATEGORIES.split(", ")
            : [],
          TAGS: batchProduct.TAGS?.length ? batchProduct.TAGS.split(", ") : [],
        }}
        // validationSchema={ProductSettingsSchema}
        onSubmit={handleSubmit}
        innerRef={formikForm}
      >
        {({ values, setFieldValue }) => (
          <Form>
            <div className="grid grid-cols-3 gap-5">
              {formItems.map((item, index) => (
                <div key={index} className="w-full">
                  <div className="text-14 mb-[5px]">
                    {item.name
                      ?.split("_")
                      .map((i: any) => capitalizeFirstLetter(i.toLowerCase()))
                      .join(" ")}
                  </div>
                  <div className="w-full">
                    {getComponent(item, index, setFieldValue, values)}
                  </div>
                </div>
              ))}
            </div>
          </Form>
        )}
      </Formik>
    </Modal>
  );
}

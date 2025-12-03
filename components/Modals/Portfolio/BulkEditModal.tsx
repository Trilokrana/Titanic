import Modal from "@/components/Customized/Modal";
import { ModalProps, Select, Spin, message } from "antd";
import React, { useEffect, useRef, useState } from "react";
import { Inter } from "next/font/google";
import { useSearchParams } from "next/navigation";
import Axios from "@/utils/axios";
import { Field, Form, Formik } from "formik";
import { Currencies } from "@/data/currencies";
import Input from "@/components/Customized/Input";
import InputSelect from "@/components/Customized/InputSelect";
import { capitalizeFirstLetter } from "@/utils/functions";
import { LanguagesFilter } from "@/data/languages";

const inter = Inter({ subsets: ["latin"] });

const formItems = [
  { name: "BUYING_PRICE", type: "number" },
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
  {
    name: "PRIME",
    type: "select",
    options: [
      {
        label: "PRIME",
        value: "PRIME",
      },
      {
        label: "PRIME_PLUS",
        value: "PRIME_PLUS",
      },
      {
        label: "NO",
        value: "",
      },
    ],
  },
  { name: "DISCOUNTS", type: "textarea" },
  { name: "NOTES", type: "textarea" },
  {
    name: "EMAILS",
    type: "textarea",
    placeholder: "Emails (new on each line)",
  },
  {
    name: "PHONES",
    type: "textarea",
    placeholder: "Phones (new on each line)",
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
  { name: "EXPLICIT_SUBJECTS", type: "text" },
  { name: "EXPLICIT_CONTENT_SURCHARGE", type: "text" },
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
  {
    name: "IS_MANUAL_PRICE_CHECKED",
    type: "select",
    options: [
      {
        label: "YES",
        value: true,
      },
    ],
  },
];

interface BulkEditModalProps extends ModalProps {
  apiData: any;
  onDone: () => void;
}

export default function BulkEditModal({
  apiData,
  onDone,
  ...props
}: BulkEditModalProps) {
  const formikForm = useRef(null) as any;

  const { get } = useSearchParams();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const getComponent = (item: any, index: number, setFieldValue: any) => {
    if (item.type === "select") {
      return (
        <Select
          options={item.options}
          placeholder={item.name
            ?.split("_")
            .map((i: any) => capitalizeFirstLetter(i.toLowerCase()))
            .join(" ")}
          onChange={(val: any) => {
            setFieldValue(item.name, val);
          }}
          className="h-[44px] text-14"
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
          placeholder={
            item?.placeholder ??
            item.name
              ?.split("_")
              .map((i: any) => capitalizeFirstLetter(i.toLowerCase()))
              .join(" ")
          }
          className="text-14"
        />
      );
    }

    return (
      <Field
        type={item.type}
        as={Input}
        key={index}
        name={item.name}
        placeholder={item.name
          ?.split("_")
          .map((i: any) => capitalizeFirstLetter(i.toLowerCase()))
          .join(" ")}
        className="text-14"
      />
    );
  };

  const handleSubmit = async () => {
    let updatedData: any = {};

    for (let i = 0; i < formItems.length; i++) {
      const item = formItems[i];
      if (formikForm.current?.values?.[item.name]?.toString()?.length) {
        // @ts-ignore
        updatedData[item.name] = formikForm.current?.values?.[item.name];
      }
    }

    if (updatedData?.EMAILS) {
      let filteredArray = updatedData.EMAILS?.split("\n")
        .map((i: any) => i?.trim())
        .filter((i: any) => i.length > 0 && i?.includes("@"));

      if (filteredArray?.length) {
        updatedData.EMAILS = filteredArray;
      } else {
        delete updatedData.EMAILS;
      }
    }

    if (updatedData?.PHONES) {
      let filteredArray = updatedData.PHONES?.split("\n")
        .map((i: any) => i?.trim())
        .filter((i: any) => i.length > 0);

      if (filteredArray?.length) {
        updatedData.PHONES = filteredArray;
      } else {
        delete updatedData.PHONES;
      }
    }

    let resp = await Axios.post(
      "/api/admin/portfolio/bulk-update-batch-products",
      {
        ...apiData,
        dataToBeUpdated: updatedData,
      },
    );

    if (!!resp.data?.error) {
      return message.error("Something went wrong!");
    }

    message.success("Bulk edit successful!");
    setSubmitting(false);
    onDone();
  };

  useEffect(() => {
    if (submitting) {
      formikForm.current?.handleSubmit();
    }
  }, [submitting]);

  useEffect(() => {
    if (!props?.open) setLoading(true);
  }, [open]);

  return (
    <Modal
      {...props}
      width={600}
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
          <div className="text-18 text-[#101828] font-semibold">Bulk Edit</div>
          <div className="mt-1 text-14 leading-20 font-normal text-[#475467]">
            All selected product will be edited in bulk. This action is
            irreversible.
          </div>
        </>
      }
    >
      <Formik
        initialValues={{
          BUYING_PRICE: "",
          BUYING_PRICE_CURRENCY: "",
          SELLING_PRICE: "",
          DISCOUNTS: "",
          ADVERTISING_LABELLING: "",
          LINK_TYPE: "",
          NOTES: "",
          IS_RESELLER: "",
          EMAILS: "",
          PHONES: "",
          CONTACT_NAME: "",
          COMPANY_NAME: "",
          LANGUAGE: "",
          DELIVERY_DAYS: "",
          GUARANTEED_ONLINE_FOR: "",
          EXPLICIT_CONTENT: "",
          EXPLICIT_SUBJECTS: "",
          EXPLICIT_CONTENT_SURCHARGE: "",
          IS_OWNER: "",
        }}
        // validationSchema={ProductSettingsSchema}
        onSubmit={handleSubmit}
        innerRef={formikForm}
      >
        {({ setFieldValue }) => (
          <Form>
            <div className="grid grid-cols-2 gap-5">
              {formItems.map((item, index) =>
                getComponent(item, index, setFieldValue),
              )}
            </div>
          </Form>
        )}
      </Formik>
    </Modal>
  );
}

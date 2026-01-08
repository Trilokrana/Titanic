import React from "react";
import { Inter } from "next/font/google";
import Input from "@/components/Customized/Input";
import { SaveIcon } from "@/components/Icons";
import styled from "styled-components";
import Select from "@/components/Customized/Select";

const inter = Inter({ subsets: ["latin"] });
const { TextArea } = Input;
import { message, Modal } from "antd";
import { cn } from "@/utils/cn";
import { TPublisherDomainData } from "@/types/publisher";
import Show from "@/components/Others/Show";
import Spinner from "@/components/Customized/Spinner";
import Button from "@/components/Customized/Button";
import { useFormik } from "formik";
import Axios from "@/utils/axios";
import { publisherSiteEditSchema } from "@/schema/publisher";
import { Currencies } from "@/data/currencies";

const StyledModal = styled(Modal)`
  .ant-modal-content {
    padding: 0px;
  }
`;

type EditSiteModalProps = {
  domainInfo: TPublisherDomainData;
  loading: boolean;
  onUpdated: () => void;
  [key: string]: any;
};

export default function EditSiteModal({
  domainInfo,
  loading,
  onUpdated,
  ...props
}: EditSiteModalProps) {
  const formik = useFormik({
    initialValues: {
      OFFER_ID: domainInfo?.OFFER_ID,
      PRODUCT_ID: domainInfo?.PRODUCT_ID,
      DOMAIN: domainInfo?.DOMAIN,
      NOTES: domainInfo?.NOTES || "",
      PRICE: domainInfo?.PRICE || "",
      BUYING_PRICE: domainInfo?.BUYING_PRICE || "",
      BUYING_PRICE_CURRENCY: domainInfo?.BUYING_PRICE_CURRENCY || "",
      BUYING_PRICE_EUR_CONVERSION_RATE:
        domainInfo?.BUYING_PRICE_EUR_CONVERSION_RATE || "",
      ADVERTISING_LABELLING: domainInfo?.ADVERTISING_LABELLING || "",
      LINK_TYPE: domainInfo?.LINK_TYPE || "",
      IS_RESELLER: domainInfo?.IS_RESELLER ?? false,
      IS_OWNER: domainInfo?.IS_OWNER ?? false,
      DELIVERY_DAYS: domainInfo?.DELIVERY_DAYS || "",
      GUARANTEED_ONLINE_FOR: domainInfo?.GUARANTEED_ONLINE_FOR || "",
      DISCOUNTS: domainInfo?.DISCOUNTS || "",
      EXPLICIT_CONTENT: domainInfo?.EXPLICIT_CONTENT || "NO",
      // ...existing code...
      EXPLICIT_SUBJECTS: Array.isArray(domainInfo?.EXPLICIT_SUBJECTS)
        ? domainInfo?.EXPLICIT_SUBJECTS
        : (domainInfo?.EXPLICIT_SUBJECTS || "").split(", ").filter(Boolean),
      // ...existing code...
      EXPLICIT_CONTENT_SURCHARGE: domainInfo?.EXPLICIT_CONTENT_SURCHARGE || "",
      EXPLICIT_BUYING_PRICE: domainInfo?.EXPLICIT_BUYING_PRICE || "",
    },
    enableReinitialize: true,
    validationSchema: publisherSiteEditSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const res = await Axios.post(
          `/api/admin/publisher-management/update-publisher-site`,
          values
        );
        message.success("Site updated successfully!");
        onUpdated();
        props.onCancel();
      } catch (error: any) {
        message.error(error.message);
        props.onCancel();
      } finally {
        setSubmitting(false); // Ensure isSubmitting is reset
      }
    },
  });

  const handleFormSubmit = async () => {
    const errors = await formik.validateForm();

    if (Object.keys(errors).length > 0) {
      Object.values(errors).forEach((error) => {
        if (typeof error === "string") {
          message.error(error);
        }
      });
      return;
    }

    formik.handleSubmit();
  };

  return (
    <StyledModal
      {...props}
      width={800}
      className={cn("!px-0", inter.className)}
      okText="Submit"
      footer={null}
      closeIcon={false}
      title={
        <>
          <Show IF={loading}>
            <div className="flex gap-2 justify-between items-center px-6 py-4">
              Loading...
            </div>
          </Show>
          <Show IF={!loading}>
            <div className="flex gap-2 justify-between items-center px-6 py-4">
              <div className="flex flex-col whitespace-nowrap">
                <div className="flex gap-2 items-center text-2xl font-semibold leading-7 text-gray-900">
                  <div
                    className={cn(
                      "shrink-0 self-stretch my-auto w-2 h-2 rounded-full",
                      {
                        "bg-green-500": domainInfo?.AVAILABLE,
                        "bg-red-500": !domainInfo?.AVAILABLE,
                      }
                    )}
                  />
                  <div className="self-stretch">{domainInfo?.DOMAIN}</div>
                </div>
              </div>
              <div className="flex flex-col justify-center items-center">
                <Button
                  onClick={() => handleFormSubmit()}
                  disabled={formik.isSubmitting}
                  loading={formik.isSubmitting}
                  type="primary"
                >
                  <SaveIcon className="w-4 stroke-white" />
                  <div>Save changes</div>
                </Button>
              </div>
            </div>
          </Show>
        </>
      }
    >
      <Show IF={loading}>
        <div className="flex justify-center items-center border-t min-h-[400px]">
          <Spinner />
        </div>
      </Show>
      <Show IF={!loading}>
        <form onSubmit={formik.handleSubmit}>
          <div className="flex flex-col border-t">
            {/* Domain & Notes */}
            <div className="flex flex-col py-6 px-6 border-b">
              <div className="text-lg font-semibold leading-7 text-gray-900">
                ID: {domainInfo?.PRODUCT_ID}
              </div>
              <div className="flex flex-col gap-1.5 mt-4">
                <label
                  htmlFor="notes"
                  className="font-medium text-gray-400 text-sm"
                >
                  Notes (Internal to this domain only)
                </label>
                <TextArea
                  size="large"
                  id="NOTES"
                  rows={2}
                  value={formik.values.NOTES}
                  onChange={formik.handleChange}
                />
              </div>
              <div className="flex flex-col gap-1.5 mt-4">
                <label
                  htmlFor="notes"
                  className="font-medium text-gray-400 text-sm"
                >
                  Discount (Internal to this domain only)
                </label>
                <TextArea
                  size="large"
                  id="DISCOUNTS"
                  rows={1}
                  value={formik.values.DISCOUNTS}
                  onChange={formik.handleChange}
                />
              </div>
            </div>

            {/* Pricing */}
            <div className="flex flex-col py-6  px-6 border-b">
              <div className="flex flex-col w-full whitespace-nowrap">
                <div className="flex gap-1 max-md:flex-wrap">
                  <div className="flex-1 my-auto text-lg font-semibold leading-7 text-gray-900">
                    Pricing
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 mt-8 gap-6">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="BUYING_PRICE"
                    className="font-medium text-sm text-gray-400"
                  >
                    Buying Price
                  </label>
                  <Input
                    size="large"
                    id="BUYING_PRICE"
                    type="number"
                    value={formik.values.BUYING_PRICE}
                    onChange={formik.handleChange}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="EXPLICIT_BUYING_PRICE"
                    className="font-medium text-sm text-gray-400"
                  >
                    Explicit Buying Price
                  </label>
                  <Input
                    size="large"
                    id="EXPLICIT_BUYING_PRICE"
                    type="number"
                    value={formik.values.EXPLICIT_BUYING_PRICE}
                    onChange={formik.handleChange}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="BUYING_PRICE_CURRENCY"
                    className="font-medium text-sm text-gray-400"
                  >
                    Buying Price Currency
                  </label>
                  <Select
                    showSearch
                    options={Currencies.map((c) => ({ value: c.code }))}
                    value={formik.values.BUYING_PRICE_CURRENCY}
                    onChange={(val: any) => {
                      formik.setFieldValue("BUYING_PRICE_CURRENCY", val);
                    }}
                    className="w-full h-[44px] text-14"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="BUYING_PRICE_EUR_CONVERSION_RATE"
                    className="font-medium text-sm text-gray-400"
                  >
                    Buying Price EUR Conversion Rate
                  </label>
                  <Input
                    size="large"
                    type="number"
                    id="BUYING_PRICE_EUR_CONVERSION_RATE"
                    value={formik.values.BUYING_PRICE_EUR_CONVERSION_RATE}
                    onChange={formik.handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Extras */}
            <div className="flex flex-col py-6  px-6 border-b">
              <div className="flex flex-col w-full whitespace-nowrap">
                <div className="flex gap-1 max-md:flex-wrap">
                  <div className="flex-1 my-auto text-lg font-semibold leading-7 text-gray-900">
                    Extras
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 mt-8 gap-6">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="ADVERTISING_LABELLING"
                    className="font-medium text-sm text-gray-400"
                  >
                    Advertising Labelling
                  </label>
                  <Select
                    options={["YES", "NO", "OPTIONAL", "N/A"].map((i) => ({
                      value: i,
                    }))}
                    value={formik.values.ADVERTISING_LABELLING}
                    onChange={(val: any) => {
                      formik.setFieldValue("ADVERTISING_LABELLING", val);
                    }}
                    className="w-full h-[44px] text-14"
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
                    options={["DOFOLLOW", "NOFOLLOW", "N/A"].map((i) => ({
                      value: i,
                    }))}
                    value={formik.values.LINK_TYPE}
                    onChange={(val: any) => {
                      formik.setFieldValue("LINK_TYPE", val);
                    }}
                    className="w-full h-[44px] text-14"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="IS_RESELLER"
                    className="font-medium text-sm text-gray-400"
                  >
                    Is Reseller
                  </label>
                  <Select
                    options={[
                      { label: "YES", value: true },
                      { label: "NO", value: false },
                    ]}
                    value={formik.values.IS_RESELLER}
                    onChange={(val: any) => {
                      formik.setFieldValue("IS_RESELLER", val);
                    }}
                    className="w-full h-[44px] text-14"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="IS_OWNER"
                    className="font-medium text-sm text-gray-400"
                  >
                    Is Owner
                  </label>
                  <Select
                    options={[
                      { label: "YES", value: true },
                      { label: "NO", value: false },
                    ]}
                    value={formik.values.IS_OWNER}
                    onChange={(val: any) => {
                      formik.setFieldValue("IS_OWNER", val);
                    }}
                    className="w-full h-[44px] text-14"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="DELIVERY_DAYS"
                    className="font-medium text-sm text-gray-400"
                  >
                    Delivery Days
                  </label>
                  <Input
                    size="large"
                    id="DELIVERY_DAYS"
                    type="number"
                    autoComplete="off"
                    value={formik.values.DELIVERY_DAYS}
                    onChange={formik.handleChange}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="GUARANTEED_ONLINE_FOR"
                    className="font-medium text-sm text-gray-400"
                  >
                    Guaranteed Online For
                  </label>
                  <Input
                    size="large"
                    id="GUARANTEED_ONLINE_FOR"
                    type="text"
                    autoComplete="off"
                    value={formik.values.GUARANTEED_ONLINE_FOR}
                    onChange={formik.handleChange}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="EXPLICIT_CONTENT"
                    className="font-medium text-sm text-gray-400"
                  >
                    Explicit Contents
                  </label>
                  <Select
                    options={["YES", "NO", "N/A"].map((i) => ({ value: i }))}
                    value={formik.values.EXPLICIT_CONTENT}
                    onChange={(val: any) => {
                      formik.setFieldValue("EXPLICIT_CONTENT", val);
                    }}
                    className="w-full h-[44px] text-14"
                  />
                </div>

                <div className="col-span-2 flex flex-col gap-1.5">
                  <label
                    htmlFor="EXPLICIT_SUBJECTS"
                    className="font-medium text-sm text-gray-400"
                  >
                    Explicit Subjects
                  </label>
                  <Select
                    mode="multiple"
                    id="EXPLICIT_SUBJECTS"
                    value={formik.values.EXPLICIT_SUBJECTS}
                    size="large"
                    onChange={(value) =>
                      formik.setFieldValue("EXPLICIT_SUBJECTS", value)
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
                </div>
              </div>
            </div>
          </div>
        </form>
      </Show>
    </StyledModal>
  );
}

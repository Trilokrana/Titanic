import React, { useState } from "react";
import { Inter } from "next/font/google";
import { ArrowDownCircleIcon } from "@heroicons/react/24/outline";
import Input from "@/components/Customized/Input";
import Select from "@/components/Customized/Select";

const inter = Inter({ subsets: ["latin"] });
const { TextArea } = Input;
import { Checkbox, message, ModalProps, Tooltip } from "antd";
import { cn } from "@/utils/cn";
import Button from "@/components/Customized/Button";
import { useFormik } from "formik";
import Axios from "@/utils/axios";
import { LanguagesFilter } from "@/data/languages";
import { publisherAddSiteSchema } from "@/schema/publisher";
import { Currencies } from "@/data/currencies";
import { Countries } from "@/data/countries";
import { IAB_Categories } from "@/data/iab-cats";
import Modal from "@/components/Customized/Modal";
import CustomTooltip from "@/components/Customized/Tooltip";
import { InfoCircleIcon2 } from "@/components/Icons";

interface AddSiteModalProps extends ModalProps {
  publisherId: string;
  onDone: () => void;
}

export default function AddSiteModal({
  publisherId,
  onDone,
  ...props
}: AddSiteModalProps) {
  const [updatingMetrics, setUpdatingMetrics] = useState(false);
  const formik = useFormik({
    initialValues: {
      PUBLISHER_ID: publisherId,
      DOMAIN: "",
      NOTES: "",
      PRICE: "",
      BUYING_PRICE: "",
      BUYING_PRICE_CURRENCY: "EUR",
      BUYING_PRICE_EUR_CONVERSION_RATE: "",
      SALE: "",
      EXPLICIT_SALE: "",
      DR: "",
      DA: "",
      SI: "",
      LD: "",
      RD: "",
      SS: "",
      AS: "",
      TRAFFIC: "",
      RL_RATIO: "",
      KEYWORDS: "",
      LANGUAGE: "",
      NEW_CATEGORIES: [],
      NEW_TAGS: [],
      ADVERTISING_LABELLING: "",
      LINK_TYPE: "",
      IS_RESELLER: false,
      IS_OWNER: false,
      AVAILABLE: true,
      DELIVERY_DAYS: "",
      GUARANTEED_ONLINE_FOR: "",
      DISCOUNTS: "",
      EXPLICIT_CONTENT: "NO",
      EXPLICIT_SUBJECTS: [],
      EXPLICIT_CONTENT_SURCHARGE: "",
      EXPLICIT_PRICE: "",
      EXPLICIT_BUYING_PRICE: "",
      COUNTRY: "",
    },
    enableReinitialize: true,
    validationSchema: publisherAddSiteSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        await Axios.post(`/api/admin/publisher-management/add-site`, values);
        message.success("Site added successfully!");
        resetForm();
        onDone();
      } catch (error: any) {
        message.error(error.response?.data?.error || "Something went wrong!");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = await formik.validateForm();
    if (Object.keys(errors).length > 0) {
      // Set touched state for all fields with errors so they display below inputs
      formik.setTouched(
        Object.keys(errors).reduce((touched, field) => {
          touched[field] = true;
          return touched;
        }, {} as any)
      );
      return;
    }
    formik.handleSubmit();
  };

  const handleUpdateMetrics = async () => {
    if (!formik?.values.DOMAIN) {
      message.warning("Please enter the Domain!");
      return;
    }
    try {
      setUpdatingMetrics(true);
      const res = await Axios.post(`/api/admin/portfolio/domain/get-metrics`, {
        domains: [formik?.values.DOMAIN],
      });
      formik.setValues((prevValues) => {
        const RD = Number(res.data[0]?.RD) || 0;
        const LD = Number(res.data[0]?.LD) || 0;
        return {
          ...prevValues,
          DR: res.data[0]?.DR ?? prevValues.DR,
          RD: res.data[0]?.RD ?? prevValues.RD,
          TRAFFIC: res.data[0]?.TRAFFIC ?? prevValues.TRAFFIC,
          KEYWORDS: res.data[0]?.KEYWORDS ?? prevValues.KEYWORDS,
          LD: res.data[0]?.LD ?? prevValues.LD,
          SI: res.data[0]?.SI ?? prevValues.SI,
          DA: res.data[0]?.DA ?? prevValues.DA,
          SS: res.data[0]?.SS ?? prevValues.SS,
          RL_RATIO:
            RD > 0 && LD > 0 ? (RD / LD).toFixed(4) : prevValues.RL_RATIO,
          COUNTRY:
            Countries.find(
              (country) => country.country_name === res.data[0]?.COUNTRY
            )?.country_code || prevValues.COUNTRY,
        };
      });
    } catch (error) {
      console.error("Failed to update metrics: ", error);
    } finally {
      setUpdatingMetrics(false);
    }
  };

  return (
    <Modal
      {...props}
      width={800}
      className={cn("!px-0", inter.className)}
      okText="Submit"
      title={<>Add Site</>}
      okButtonProps={{
        className: "bg-primary",
        loading: formik.isSubmitting,
      }}
      cancelText="Cancel"
      onOk={(e) => handleFormSubmit(e)}
    >
      <form onSubmit={formik.handleSubmit}>
        <div className="flex flex-col">
          <div className="grid grid-cols-3 gap-6">
            <div className="col-span-3 flex flex-col gap-1.5">
              <label htmlFor="DOMAIN" className="font-medium text-sm">
                Domain
              </label>
              <Input
                addonBefore="https://"
                size="large"
                id="DOMAIN"
                value={formik.values.DOMAIN}
                onChange={formik.handleChange}
                autoComplete="off"
                suffix={<></>}
              />
              {formik.touched.DOMAIN && formik.errors.DOMAIN && (
                <span className="text-red-500 text-sm">
                  {formik.errors.DOMAIN}
                </span>
              )}
            </div>
            <div className="col-span-3 grid grid-cols-3 gap-6">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="SALE" className="font-medium text-sm">
                  Sale Discount (%)
                </label>
                <Input
                  size="large"
                  id="SALE"
                  type="number"
                  value={formik.values.SALE}
                  onChange={formik.handleChange}
                  autoComplete="off"
                />
                {formik.touched.SALE && formik.errors.SALE && (
                  <span className="text-red-500 text-sm">
                    {formik.errors.SALE}
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="EXPLICIT_SALE" className="font-medium text-sm">
                  Explicit Sale Discount (%)
                </label>
                <Input
                  size="large"
                  id="EXPLICIT_SALE"
                  type="number"
                  value={formik.values.EXPLICIT_SALE}
                  onChange={formik.handleChange}
                  autoComplete="off"
                />
                {formik.touched.EXPLICIT_SALE &&
                  formik.errors.EXPLICIT_SALE && (
                    <span className="text-red-500 text-sm">
                      {formik.errors.EXPLICIT_SALE}
                    </span>
                  )}
              </div>
              <div className="flex flex-col gap-1.5">
                <Tooltip title="Whether the site is currently listed in products table for new orders">
                  <label htmlFor="AVAILABLE" className="font-medium text-sm">
                    <span>Active</span>
                    <InfoCircleIcon2 className="inline w-4 h-4 ml-1 -mt-0.5 text-gray-400" />
                  </label>
                </Tooltip>
                <Select
                  options={[
                    {
                      label: "YES",
                      value: true,
                    },
                    {
                      label: "NO",
                      value: false,
                    },
                  ]}
                  value={formik.values.AVAILABLE}
                  onChange={(val: any) => {
                    formik.setFieldValue("AVAILABLE", val);
                  }}
                  className="w-full h-[44px] text-14"
                />
              </div>
            </div>

            <div className="col-span-3 flex flex-col gap-1.5">
              <label
                htmlFor="NOTES"
                className="font-medium text-gray-400 text-sm flex items-center gap-2"
              >
                <span>Notes</span>
                <CustomTooltip title="Site's specific requirements or any other notes related to this site">
                  <InfoCircleIcon2 />
                </CustomTooltip>
              </label>
              <TextArea
                size="large"
                id="NOTES"
                autoComplete="off"
                rows={2}
                value={formik.values.NOTES}
                onChange={formik.handleChange}
              />
            </div>
            <div className="col-span-3 flex flex-col gap-1.5">
              <label
                htmlFor="DISCOUNTS"
                className="font-medium text-gray-400 text-sm"
              >
                Discount Notes
              </label>
              <TextArea
                size="large"
                id="DISCOUNTS"
                autoComplete="off"
                rows={2}
                value={formik.values.DISCOUNTS}
                onChange={formik.handleChange}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="BUYING_PRICE"
                className="font-medium text-sm text-gray-400"
              >
                Buying Price*
              </label>
              <Input
                size="large"
                id="BUYING_PRICE"
                type="number"
                autoComplete="off"
                value={formik.values.BUYING_PRICE}
                onChange={formik.handleChange}
              />
              {formik.touched.BUYING_PRICE && formik.errors.BUYING_PRICE && (
                <span className="text-red-500 text-sm">
                  {formik.errors.BUYING_PRICE}
                </span>
              )}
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
                autoComplete="off"
                value={formik.values.EXPLICIT_BUYING_PRICE}
                onChange={formik.handleChange}
              />
              {formik.touched.EXPLICIT_BUYING_PRICE &&
                formik.errors.EXPLICIT_BUYING_PRICE && (
                  <span className="text-red-500 text-sm">
                    {formik.errors.EXPLICIT_BUYING_PRICE}
                  </span>
                )}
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
              {formik.touched.BUYING_PRICE_CURRENCY &&
                formik.errors.BUYING_PRICE_CURRENCY && (
                  <span className="text-red-500 text-sm">
                    {formik.errors.BUYING_PRICE_CURRENCY}
                  </span>
                )}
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
                autoComplete="off"
                id="BUYING_PRICE_EUR_CONVERSION_RATE"
                value={formik.values.BUYING_PRICE_EUR_CONVERSION_RATE}
                onChange={formik.handleChange}
              />
              {formik.touched.BUYING_PRICE_EUR_CONVERSION_RATE &&
                formik.errors.BUYING_PRICE_EUR_CONVERSION_RATE && (
                  <span className="text-red-500 text-sm">
                    {formik.errors.BUYING_PRICE_EUR_CONVERSION_RATE}
                  </span>
                )}
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="PRICE"
                className="font-medium text-sm text-gray-400"
              >
                Sell Price*
              </label>
              <Input
                size="large"
                id="PRICE"
                type="number"
                autoComplete="off"
                value={formik.values.PRICE}
                onChange={formik.handleChange}
              />
              {formik.touched.PRICE && formik.errors.PRICE && (
                <span className="text-red-500 text-sm">
                  {formik.errors.PRICE}
                </span>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="EXPLICIT_PRICE"
                className="font-medium text-sm text-gray-400"
              >
                Explicit Sell Price
              </label>
              <Input
                size="large"
                id="EXPLICIT_PRICE"
                type="number"
                autoComplete="off"
                value={formik.values.EXPLICIT_PRICE}
                onChange={formik.handleChange}
              />
              {formik.touched.EXPLICIT_PRICE &&
                formik.errors.EXPLICIT_PRICE && (
                  <span className="text-red-500 text-sm">
                    {formik.errors.EXPLICIT_PRICE}
                  </span>
                )}
            </div>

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
              {formik.touched.DELIVERY_DAYS && formik.errors.DELIVERY_DAYS && (
                <span className="text-red-500 text-sm">
                  {formik.errors.DELIVERY_DAYS}
                </span>
              )}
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
                  {
                    label: "YES",
                    value: true,
                  },
                  {
                    label: "NO",
                    value: false,
                  },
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
                  {
                    label: "YES",
                    value: true,
                  },
                  {
                    label: "NO",
                    value: false,
                  },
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
              {formik.touched.GUARANTEED_ONLINE_FOR &&
                formik.errors.GUARANTEED_ONLINE_FOR && (
                  <span className="text-red-500 text-sm">
                    {formik.errors.GUARANTEED_ONLINE_FOR}
                  </span>
                )}
            </div>

            <div className="col-span-3 flex flex-col gap-1.5 mt-1">
              <div className="mb-1 flex justify-between">
                <label htmlFor="EXPLICIT_CONTENT">
                  <Checkbox
                    checked={formik.values?.EXPLICIT_CONTENT === "YES"}
                    className="font-medium text-sm text-gray-400"
                    onChange={(e) =>
                      formik.setFieldValue(
                        "EXPLICIT_CONTENT",
                        e.target.checked ? "YES" : null
                      )
                    }
                  >
                    Accept Explicit Topics
                  </Checkbox>
                </label>
              </div>
              <Select
                disabled={formik.values?.EXPLICIT_CONTENT !== "YES"}
                mode="multiple"
                id="EXPLICIT_SUBJECTS"
                value={formik.values.EXPLICIT_SUBJECTS}
                size="large"
                onChange={(value) =>
                  formik.setFieldValue("EXPLICIT_SUBJECTS", value)
                }
                placeholder="Select explicit subjects"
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
            <div className="col-span-3 flex flex-col gap-1.5">
              <label
                htmlFor="EXPLICIT_CONTENT_SURCHARGE"
                className="font-medium text-sm text-gray-400"
              >
                Explicit Content Surcharge
              </label>
              <TextArea
                size="large"
                id="EXPLICIT_CONTENT_SURCHARGE"
                rows={2}
                autoComplete="off"
                value={formik.values.EXPLICIT_CONTENT_SURCHARGE}
                onChange={formik.handleChange}
              />
            </div>
          </div>

          {/* Metrics */}
          <div className="flex flex-col mt-8">
            <div className="flex flex-col w-full whitespace-nowrap">
              <div className="flex gap-1 max-md:flex-wrap">
                <div className="flex-1 my-auto text-lg font-semibold leading-7 text-gray-900">
                  Metrics
                </div>
                <div className="flex flex-col justify-center">
                  <Button
                    disabled={updatingMetrics}
                    loading={updatingMetrics}
                    onClick={() => handleUpdateMetrics()}
                  >
                    <ArrowDownCircleIcon className="w-4 stroke-2" />
                    <div>Fetch metrics</div>
                  </Button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 mt-8 mb-6 gap-6">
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
                  type="number"
                  autoComplete="off"
                  value={formik.values.DR}
                  onChange={formik.handleChange}
                />
                {formik.touched.DR && formik.errors.DR && (
                  <span className="text-red-500 text-sm">
                    {formik.errors.DR}
                  </span>
                )}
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
                  type="number"
                  autoComplete="off"
                  value={formik.values.DA}
                  onChange={formik.handleChange}
                />
                {formik.touched.DA && formik.errors.DA && (
                  <span className="text-red-500 text-sm">
                    {formik.errors.DA}
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="SI"
                  className="font-medium text-sm text-gray-400"
                >
                  Sichtbarkeitsindex (Sistrix)
                </label>
                <Input
                  size="large"
                  id="SI"
                  type="number"
                  autoComplete="off"
                  value={formik.values.SI}
                  onChange={formik.handleChange}
                />
                {formik.touched.SI && formik.errors.SI && (
                  <span className="text-red-500 text-sm">
                    {formik.errors.SI}
                  </span>
                )}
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
                  type="number"
                  autoComplete="off"
                  value={formik.values.RL_RATIO}
                  onChange={formik.handleChange}
                />
                {formik.touched.RL_RATIO && formik.errors.RL_RATIO && (
                  <span className="text-red-500 text-sm">
                    {formik.errors.RL_RATIO}
                  </span>
                )}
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
                  type="number"
                  autoComplete="off"
                  value={formik.values.RD}
                  onChange={formik.handleChange}
                />
                {formik.touched.RD && formik.errors.RD && (
                  <span className="text-red-500 text-sm">
                    {formik.errors.RD}
                  </span>
                )}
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
                  type="number"
                  autoComplete="off"
                  value={formik.values.LD}
                  onChange={formik.handleChange}
                />
                {formik.touched.LD && formik.errors.LD && (
                  <span className="text-red-500 text-sm">
                    {formik.errors.LD}
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="KEYWORDS"
                  className="font-medium text-sm text-gray-400"
                >
                  Indexed Keywords
                </label>

                <Input
                  size="large"
                  id="KEYWORDS"
                  type="number"
                  autoComplete="off"
                  value={formik.values.KEYWORDS}
                  onChange={formik.handleChange}
                />
                {formik.touched.KEYWORDS && formik.errors.KEYWORDS && (
                  <span className="text-red-500 text-sm">
                    {formik.errors.KEYWORDS}
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="TRAFFIC"
                  className="font-medium text-sm text-gray-400"
                >
                  Traffic
                </label>

                <Input
                  size="large"
                  id="TRAFFIC"
                  type="number"
                  autoComplete="off"
                  value={formik.values.TRAFFIC}
                  onChange={formik.handleChange}
                />
                {formik.touched.TRAFFIC && formik.errors.TRAFFIC && (
                  <span className="text-red-500 text-sm">
                    {formik.errors.TRAFFIC}
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="SS"
                  className="font-medium text-sm text-gray-400"
                >
                  Spam Score
                </label>

                <Input
                  size="large"
                  id="SS"
                  type="number"
                  autoComplete="off"
                  value={formik.values.SS}
                  onChange={formik.handleChange}
                />
                {formik.touched.SS && formik.errors.SS && (
                  <span className="text-red-500 text-sm">
                    {formik.errors.SS}
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="AAS"
                  className="font-medium text-sm text-gray-400"
                >
                  Authority Score
                </label>

                <Input
                  size="large"
                  id="AS"
                  type="number"
                  autoComplete="off"
                  value={formik.values.AS}
                  onChange={formik.handleChange}
                />
                {formik.touched.AS && formik.errors.AS && (
                  <span className="text-red-500 text-sm">
                    {formik.errors.AS}
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="LANGUAGE"
                  className="font-medium text-sm text-gray-400"
                >
                  Language
                </label>

                <Select
                  id="language"
                  showSearch
                  optionFilterProp="label"
                  value={formik.values.LANGUAGE}
                  size="large"
                  onChange={(value) => formik.setFieldValue("LANGUAGE", value)}
                  options={LanguagesFilter.map((item) => {
                    return {
                      value: item.toLocaleUpperCase(),
                      label: item.toLocaleUpperCase(),
                    };
                  })}
                />
                {formik.touched.LANGUAGE && formik.errors.LANGUAGE && (
                  <span className="text-red-500 text-sm">
                    {formik.errors.LANGUAGE}
                  </span>
                )}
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
                  showSearch
                  optionFilterProp="label"
                  value={formik.values.COUNTRY}
                  size="large"
                  onChange={(value) => formik.setFieldValue("COUNTRY", value)}
                  options={Countries.map((c) => ({
                    value: c.country_name,
                    label: c.country_name,
                  }))}
                />
                {formik.touched.COUNTRY && formik.errors.COUNTRY && (
                  <span className="text-red-500 text-sm">
                    {formik.errors.COUNTRY}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 col-span-3 gap-6">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="CATEGORY"
                    className="font-medium text-sm text-gray-400"
                  >
                    Categories*
                  </label>

                  <Select
                    mode="multiple"
                    id="CATEGORY"
                    value={formik.values.NEW_CATEGORIES}
                    size="large"
                    onChange={(value) =>
                      formik.setFieldValue("NEW_CATEGORIES", value)
                    }
                    options={IAB_Categories.map((c) => ({
                      value: c,
                      label: c,
                    }))}
                  />
                  {formik.touched.NEW_CATEGORIES &&
                    formik.errors.NEW_CATEGORIES && (
                      <span className="text-red-500 text-sm">
                        {formik.errors.NEW_CATEGORIES}
                      </span>
                    )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="TAGS"
                    className="font-medium text-sm text-gray-400"
                  >
                    Tags*
                  </label>

                  <Select
                    mode="multiple"
                    id="TAGS"
                    value={formik.values.NEW_TAGS}
                    size="large"
                    onChange={(value) =>
                      formik.setFieldValue("NEW_TAGS", value)
                    }
                    options={IAB_Categories.map((c) => ({
                      value: c,
                      label: c,
                    }))}
                  />
                  {formik.touched.NEW_TAGS && formik.errors.NEW_TAGS && (
                    <span className="text-red-500 text-sm">
                      {formik.errors.NEW_TAGS}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}

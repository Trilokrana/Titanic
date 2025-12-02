import Input from "@/components/Customized/Input";
import Modal from "@/components/Customized/Modal";
import Axios from "@/utils/axios";
import { Avatar, Checkbox, message, Select, Tooltip } from "antd";
import { ErrorMessage, Field, Form, Formik } from "formik";
import React, { useRef, useCallback, useMemo } from "react";
import * as Yup from "yup";
import { Currencies } from "@/data/currencies";
import { InfoCircleIcon } from "@/components/Icons";
import { Link } from "@/i18n/routing";
import { MailOutlined, PhoneOutlined } from "@ant-design/icons";
import Show from "@/components/Others/Show";
const { TextArea } = Input;

interface IContact {
  FNAME: string;
  LNAME: string;
  EMAIL: string;
  PHONE: string;
}

interface IPublisher {
  ID: string;
  COMPANY_NAME: string;
  DISCOUNTS: string;
  NOTES: string;
  CONTACTS: IContact[];
}

interface IProps {
  domain: string;
  onDone: () => void;
  onCreateNewPublisher: () => void;
  [key: string]: any;
}

const validationSchema = Yup.object().shape({
  PUBLISHER_ID: Yup.string().required("Publisher is required"),
  BUYING_PRICE: Yup.string().required("Buying price is required"),
  BUYING_PRICE_CURRENCY: Yup.string().required(
    "Buying price currency is required"
  ),
  BUYING_PRICE_EUR_CONVERSION_RATE: Yup.string(),
  EXPLICIT_BUYING_PRICE: Yup.string(),
  ADVERTISING_LABELLING: Yup.string(),
  DELIVERY_DAYS: Yup.string(),
  IS_RESELLER: Yup.boolean(),
  IS_OWNER: Yup.boolean(),
  LINK_TYPE: Yup.string(),
  GUARANTEED_ONLINE_FOR: Yup.string(),
  EXPLICIT_CONTENT: Yup.string(),
  EXPLICIT_SUBJECTS: Yup.array(),
  EXPLICIT_CONTENT_SURCHARGE: Yup.string(),
  DISCOUNTS: Yup.string(),
  NOTES: Yup.string(),
});

const formikInitialValues = {
  PUBLISHER_ID: "",
  BUYING_PRICE: "",
  BUYING_PRICE_CURRENCY: "EUR",
  BUYING_PRICE_EUR_CONVERSION_RATE: "",
  EXPLICIT_BUYING_PRICE: "",
  ADVERTISING_LABELLING: "",
  DELIVERY_DAYS: "",
  IS_RESELLER: false,
  IS_OWNER: false,
  LINK_TYPE: "",
  GUARANTEED_ONLINE_FOR: "",
  EXPLICIT_CONTENT: "NO",
  EXPLICIT_SUBJECTS: [],
  EXPLICIT_CONTENT_SURCHARGE: "",
  DISCOUNTS: "",
  NOTES: "",
};

function PublisherInfo({ publisher }: { publisher: any }) {
  return (
    <div className="flex justify-between items-center min-h-[40px] gap-2">
      <div className="w-fit">
        <Avatar
          style={{
            backgroundColor: "#fde3cf",
            color: "#f56a00",
            height: 36,
            width: 36,
          }}
          shape="square"
        >
          {publisher?.COMPANY_NAME ? publisher?.COMPANY_NAME.charAt(0) : "-"}
        </Avatar>
      </div>
      <div className="flex-1">
        <div>{publisher?.COMPANY_NAME ?? "-"}</div>
        <div className="text-xs flex justify-between mt-1">
          <div className="leading-[10px]">
            {publisher?.CONTACTS?.[0]?.FNAME ?? "-"}
          </div>
          <div className="text-xs flex gap-3">
            <Show IF={publisher?.CONTACTS?.[0]?.EMAIL}>
              <div className="leading-[10px]">
                <MailOutlined />
                <span className="ml-0.5">
                  {publisher?.CONTACTS?.[0]?.EMAIL ?? "-"}
                </span>
              </div>
            </Show>
            <Show IF={publisher?.CONTACTS?.[0]?.PHONE}>
              <div className="leading-[10px]">
                <PhoneOutlined />
                <span className="ml-0.5">
                  {publisher?.CONTACTS?.[0]?.PHONE ?? "-"}
                </span>
              </div>
            </Show>
          </div>
        </div>
      </div>
    </div>
  );
}

const CreatePublisherOfferModal: React.FC<IProps> = ({
  onDone,
  domain,
  ...props
}) => {
  const formikRef = useRef<any>(null);
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [publishers, setPublishers] = React.useState<IPublisher[]>([]);
  const [isPublishersLoading, setIsPublishersLoading] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleSubmit = async (
    values: typeof formikInitialValues,
    { setSubmitting, resetForm }: any
  ) => {
    try {
      await Axios.post(`/api/admin/publisher-management/create-offer`, {
        ...values,
        DOMAIN: domain,
      });
      message.success("Publisher offer created successfully!");
      resetForm();
      onDone();
    } catch (error: any) {
      message.error(error.response?.data?.error || "Something went wrong!");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddPublisher = () => {
    if (formikRef.current) {
      formikRef.current.submitForm();
    }
  };

  const handleCancel = () => {
    if (formikRef.current) {
      formikRef.current.resetForm();
    }
    setPublishers([]);
    if (props.onCancel) {
      props.onCancel();
    }
  };

  const searchPublishers = useCallback(async (searchText: string) => {
    try {
      setIsPublishersLoading(true);
      const { data } = await Axios.post(
        `/api/admin/publisher-management/get-publishers`,
        {
          search: searchText,
        }
      );
      setPublishers(data.data || []);
    } catch (error) {
      message.error("Failed to fetch publishers");
    } finally {
      setIsPublishersLoading(false);
    }
  }, []);

  const handlePublisherSearch = useCallback(
    (searchText: string) => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }

      if (!searchText.trim()) {
        setPublishers([]);
        return;
      }

      debounceTimeoutRef.current = setTimeout(() => {
        searchPublishers(searchText);
      }, 1000);
    },
    [searchPublishers]
  );

  return (
    <Modal
      {...props}
      width={680}
      styles={{ body: { padding: "16px 30px" } }}
      okType="primary"
      cancelText="Cancel"
      cancelButtonProps={{ className: "bg-secondary border-0" }}
      okButtonProps={{
        danger: true,
        className: "bg-[#7575E5!important] hover:bg-[#7575E5CC!important]",
        loading: isSubmitting,
      }}
      title={
        <>
          <div>Create Publisher Offer</div>
        </>
      }
      okText="Submit"
      onOk={handleAddPublisher}
      onCancel={handleCancel}
    >
      <Formik
        innerRef={formikRef}
        initialValues={formikInitialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ values, isSubmitting: formikIsSubmitting, setFieldValue }) => {
          // Update the local state when Formik's isSubmitting changes
          React.useEffect(() => {
            setIsSubmitting(formikIsSubmitting);
          }, [formikIsSubmitting]);

          return (
            <Form>
              <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2 flex flex-col gap-1.5">
                  <div className="mb-2 flex justify-between">
                    <label
                      htmlFor="PUBLISHER_EMAIL"
                      className="text-[15px] leading-24 text-content"
                    >
                      <span>Select Publisher</span>
                      <Tooltip title="Search & select a publisher. If the publisher is not listed, please add them using the 'Create new' link.">
                        <InfoCircleIcon className="inline-block ml-1" />
                      </Tooltip>
                    </label>
                    <Tooltip title="If the publisher is not listed, please add them using the 'Create new' button.">
                      <button
                        type="button"
                        onClick={() => props.onCreateNewPublisher()}
                      >
                        <span className="text-sm text-blue-600">
                          Create new
                        </span>
                      </button>
                    </Tooltip>
                  </div>
                  <Select
                    style={{ width: "100%", height: 64 }}
                    value={values.PUBLISHER_ID || undefined}
                    onChange={(val, option) => {
                      setFieldValue("PUBLISHER_ID", val || "");
                    }}
                    placeholder="Select Publisher"
                    className="w-full"
                    optionLabelProp="data-label"
                    loading={isPublishersLoading}
                    disabled={isPublishersLoading}
                    allowClear
                    showSearch
                    onSearch={handlePublisherSearch}
                  >
                    {publishers?.map((publisher, idx) => (
                      <Select.Option
                        value={publisher?.ID}
                        key={idx}
                        data-label={<PublisherInfo publisher={publisher} />}
                        style={{ marginBottom: "8px", borderRadius: "4px" }}
                      >
                        <PublisherInfo publisher={publisher} />
                      </Select.Option>
                    ))}
                  </Select>
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="PUBLISHER_ID"
                    component="div"
                    className="text-xs pl-2 pt-1.5 text-red-500 text-12"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="BUYING_PRICE"
                    className="font-medium text-sm text-gray-400"
                  >
                    Buying Price
                  </label>
                  <Field
                    as={Input}
                    size="large"
                    id="BUYING_PRICE"
                    name="BUYING_PRICE"
                    type="number"
                    autoComplete="off"
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="BUYING_PRICE"
                    component="div"
                    className="text-xs pl-2 pt-1.5 text-red-500 text-12"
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
                    value={values.BUYING_PRICE_CURRENCY}
                    onChange={(val: any) => {
                      setFieldValue("BUYING_PRICE_CURRENCY", val);
                    }}
                    className="w-full h-[44px] text-14"
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="BUYING_PRICE_CURRENCY"
                    component="div"
                    className="text-xs pl-2 pt-1.5 text-red-500 text-12"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="BUYING_PRICE_EUR_CONVERSION_RATE"
                    className="font-medium text-sm text-gray-400"
                  >
                    Buying Price EUR Conversion Rate
                  </label>
                  <Field
                    as={Input}
                    size="large"
                    type="number"
                    autoComplete="off"
                    id="BUYING_PRICE_EUR_CONVERSION_RATE"
                    name="BUYING_PRICE_EUR_CONVERSION_RATE"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="EXPLICIT_BUYING_PRICE"
                    className="font-medium text-sm text-gray-400"
                  >
                    Explicit Buying Price
                  </label>
                  <Field
                    as={Input}
                    size="large"
                    id="EXPLICIT_BUYING_PRICE"
                    name="EXPLICIT_BUYING_PRICE"
                    type="number"
                    autoComplete="off"
                  />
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
                    value={values.ADVERTISING_LABELLING}
                    onChange={(val: any) => {
                      setFieldValue("ADVERTISING_LABELLING", val);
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
                  <Field
                    as={Input}
                    size="large"
                    id="DELIVERY_DAYS"
                    name="DELIVERY_DAYS"
                    type="number"
                    autoComplete="off"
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
                    value={values.IS_RESELLER}
                    onChange={(val: any) => {
                      setFieldValue("IS_RESELLER", val);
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
                    value={values.IS_OWNER}
                    onChange={(val: any) => {
                      setFieldValue("IS_OWNER", val);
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
                    value={values.LINK_TYPE}
                    onChange={(val: any) => {
                      setFieldValue("LINK_TYPE", val);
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
                  <Field
                    as={Input}
                    size="large"
                    id="GUARANTEED_ONLINE_FOR"
                    name="GUARANTEED_ONLINE_FOR"
                    type="text"
                    autoComplete="off"
                  />
                </div>
                <div className="col-span-2 flex flex-col gap-1.5">
                  <label
                    htmlFor="DISCOUNTS"
                    className="font-medium text-sm text-gray-400"
                  >
                    Discounts
                  </label>
                  <Field
                    as={Input}
                    size="large"
                    id="DISCOUNTS"
                    name="DISCOUNTS"
                    autoComplete="off"
                    placeholder="e.g., 10% on 5 links, 15% on 10 links"
                  />
                </div>
                <div className="col-span-2 flex flex-col gap-1.5">
                  <div className="mb-1.5 flex justify-between">
                    <label htmlFor="EXPLICIT_CONTENT">
                      <Checkbox
                        checked={values?.EXPLICIT_CONTENT === "YES"}
                        className="font-medium text-sm text-gray-400"
                        onChange={(e) =>
                          setFieldValue(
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
                    mode="multiple"
                    id="EXPLICIT_SUBJECTS"
                    value={values.EXPLICIT_SUBJECTS}
                    onChange={(value) =>
                      setFieldValue("EXPLICIT_SUBJECTS", value)
                    }
                    style={{ width: "100%", height: 44 }}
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
                <div className="col-span-2 flex flex-col gap-1.5">
                  <label
                    htmlFor="EXPLICIT_CONTENT_SURCHARGE"
                    className="font-medium text-sm text-gray-400"
                  >
                    Explicit Content Surcharge
                  </label>
                  <Field
                    as={TextArea}
                    size="large"
                    id="EXPLICIT_CONTENT_SURCHARGE"
                    name="EXPLICIT_CONTENT_SURCHARGE"
                    rows={2}
                    autoComplete="off"
                    placeholder="e.g., +10% on buying price"
                  />
                </div>
                <div className="col-span-2 flex flex-col gap-1.5">
                  <label
                    htmlFor="NOTES"
                    className="font-medium text-sm text-gray-400"
                  >
                    Notes
                  </label>
                  <Field
                    as={TextArea}
                    size="large"
                    id="NOTES"
                    name="NOTES"
                    rows={2}
                    autoComplete="off"
                    placeholder="e.g., 500 words minimum, includes 1 revision"
                  />
                </div>
              </div>
            </Form>
          );
        }}
      </Formik>
    </Modal>
  );
};

export default CreatePublisherOfferModal;

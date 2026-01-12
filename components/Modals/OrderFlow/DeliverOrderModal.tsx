import CompetitorsPopup from "@/components/Others/CompetitorsPopup";
import Show from "@/components/Others/Show";
import { FinishOrderSchema } from "@/schema/order";
import { IFulfillment } from "@/types/order";
import Axios from "@/utils/axios";
import {
  ExclamationCircleOutlined,
  MailOutlined,
  PhoneOutlined,
} from "@ant-design/icons";
import {
  Modal as AntModal,
  Avatar,
  Checkbox,
  message,
  ModalProps,
  Select,
  Tag,
  Tooltip,
} from "antd";
import { cn } from "@/utils/cn";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useRef, useState } from "react";
import Input from "../../Customized/Input";
import styled from "styled-components";
import Modal from "../../Customized/Modal";
import { Link } from "@/i18n/routing";
import { InfoCircleIcon } from "@/components/Icons";
import { CheckCircleIcon, XMarkIcon } from "@heroicons/react/24/outline";

// Styled Input for custom placeholder color
const StyledInput = styled(Input)`
  &::placeholder {
    color: #9ca3af !important;
    opacity: 1 !important;
  }
  input::placeholder {
    color: #9ca3af !important;
    opacity: 1 !important;
  }
`;

// Helper function to check if a string is a valid URL
function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch (_) {
    const domainPattern = /^(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(?:\/.*)?$/;
    return domainPattern.test(url.trim());
  }
}

interface IProps extends ModalProps {
  order: IFulfillment;
  onDone: (order: IFulfillment) => void;
  publishers: any[];
  isPublishersLoading: boolean;
  onFetchPublishers: () => void;
  setIsPublishersLoading: (loading: boolean) => void;
  setCurrentModal: (modal: string) => void;
  setPublisherToEdit: (publisher: any | null) => void;
}

// PackageInfo component to display package details
function PackageInfo({ pkg }: { pkg: any }) {
  return (
    <div className="flex flex-col justify-between items-start h-[44px]">
      <div>{pkg?.PACKAGE_NAME ?? "-"}</div>
      <div className="flex w-full justify-between">
        <div className="text-xs">
          {pkg?.TYPE === "quantity" ? "Quantity Based" : "Amount Based"}
        </div>
        <Show IF={pkg?.TYPE === "amount"}>
          <div className="text-xs flex gap-4">
            <div>
              <span>Total:</span>
              <span className="ml-1">{pkg?.AMOUNT} EUR</span>
            </div>
            <div>
              <span>Remaining:</span>
              <span className="ml-1">
                {(+pkg?.AMOUNT - pkg?.TOTAL_SPENT).toFixed(2)} EUR
              </span>
            </div>
          </div>
        </Show>
        <Show IF={pkg?.TYPE === "quantity"}>
          <div className="text-xs flex gap-4">
            <div>
              <span>Total Quantity:</span>
              <span className="ml-1">{pkg?.QUANTITY}</span>
            </div>
            <div>
              <span>Remaining:</span>
              <span className="ml-1">{pkg?.QUANTITY - pkg?.TOTAL_SALES}</span>
            </div>
          </div>
        </Show>
      </div>
    </div>
  );
}

function PublisherInfo({ publisher }: { publisher: any }) {
  return (
    <div className="flex justify-between items-center min-h-fit gap-2">
      <div className="w-fit">
        <Avatar
          style={{
            backgroundColor: "#fde3cf",
            color: "#f56a00",
          }}
          shape="square"
        >
          {publisher?.COMPANY_NAME ? publisher?.COMPANY_NAME.charAt(0) : "-"}
        </Avatar>
      </div>
      <div className="flex-1">
        <div>{publisher?.COMPANY_NAME ?? "-"}</div>
        <div className="text-xs flex justify-between">
          <div className="leading-[10px]">
            {publisher?.CONTACT_NAMES?.[0] ?? "-"}
          </div>
          <div className="text-xs flex gap-3">
            <div className="leading-[10px]">
              <MailOutlined />
              <span className="ml-0.5">{publisher?.EMAILS?.[0] ?? "-"}</span>
            </div>
            <div className="leading-[10px]">
              <PhoneOutlined />
              <span className="ml-0.5">{publisher?.PHONES?.[0] ?? "-"}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DeliverOrderModal({
  order,
  publishers,
  isPublishersLoading,
  onFetchPublishers,
  setIsPublishersLoading,
  setCurrentModal,
  setPublisherToEdit,
  onDone,
  ...props
}: IProps) {
  const formikForm = useRef(null) as any;
  const [saving, setSaving] = useState<boolean>(false);
  const [selectedPublisher, setSelectedPublisher] = useState<any | null>(null);
  const [packages, setPackages] = useState<any[]>([]);
  const [isPackagesLoading, setIsPackagesLoading] = useState<boolean>(false);
  const [isSellPriceInputVisible, setIsSellPriceInputVisible] =
    useState<boolean>(false);
  const [isNotesInputVisible, setIsNotesInputVisible] =
    useState<boolean>(false);

  const sellPrice = +order?.PRICE + (+order?.EXTRAS_PRICE || 0);
  let buyingPrice = order?.EXPLICIT_CONTENT
    ? selectedPublisher?.EXPLICIT_BUYING_PRICE
    : selectedPublisher?.BUYING_PRICE;

  const handleDeliverOrder = () => {
    if (formikForm.current) {
      formikForm.current.submitForm();
    }
  };

  const handleSubmit = async (values: any, { setSubmitting }: any) => {
    setSaving(true);
    setSubmitting(true);
    try {
      await Axios.post("/api/v2/fulfillment/deliver-order", {
        ...values,
        PUBLISHER_ID: values.PUBLISHER_ID,
        ORDER_ID: order?.ID,
        DETAIL_ID: order?.DETAIL_ID,
      });
      message.success("Order delivered successfully!");

      if (!order.IS_FORENLINK) {
        let asanaTaskRes = await Axios.post("/api/asana/update-task", {
          ...values,
          EK: order.IS_LINK_PACKAGE ? undefined : values.EK,
          FULFILLMENT_ID: order.DETAIL_ID,
          STATUS: "FINISHED",
          ORDER_BACKLINK: values?.ORDER_BACKLINK,
          TYPE: order.IS_LINK_PACKAGE ? "LINKPAKETE" : "CONTENTLINKS",
        });

        if (!!asanaTaskRes.data?.gid) {
          message.success("Synced with Asana successfully!");
        }
      }

      // @ts-ignore
      props?.onCancel();
      onDone({ ...order, ...values, STATUS: "FINISHED" });
    } catch (error: any) {
      console.error(error);
      message.error(error.response?.data?.message || error.message);
    } finally {
      setSaving(false);
      setSubmitting(false);
    }
  };

  const fetchPackages = async (publisherId: string) => {
    if (!publisherId) return;
    setIsPackagesLoading(true);

    try {
      const response = await Axios.post(
        `/api/admin/publisher-management/get-publisher-packages`,
        {
          publisherId,
          page: 1,
          limit: 1000,
          isActive: true,
          limitsAvailable: true,
          domain: order?.PRODUCT,
        }
      );
      setPackages(response.data.data);
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setIsPackagesLoading(false);
    }
  };

  return (
    <Modal
      {...props}
      width={600}
      styles={{ body: { padding: "16px 30px" } }}
      okType="primary"
      cancelButtonProps={{ className: "bg-secondary border-0" }}
      okButtonProps={{
        loading: saving,
        danger: true,
        className: "bg-[#7575E5!important] hover:bg-[#7575E5CC!important]",
      }}
      title={
        <>
          <div className="flex items-center gap-2">
            <span>Deliver Order </span>
            <Show IF={order?.EXPLICIT_CONTENT}>
              <div className="-mt-1">
                <Tag color="#f50">Explicit</Tag>
              </div>
            </Show>
          </div>
          <div className="text-sm font-normal mt-1.5">
            Are you sure you want to finish this order? Customer gets notified
            after finishing this order.
          </div>
        </>
      }
      okText="Deliver"
      onOk={handleDeliverOrder}
    >
      <Formik
        initialValues={{
          ORDER_BACKLINK: "",
          PRICE: order?.EXPLICIT_CONTENT
            ? order?.LIVE_EXPLICIT_PRICE
            : order?.LIVE_PRICE,
          EK: buyingPrice ?? order.EK,
          PUBLISHER_REQUIREMENTS: selectedPublisher?.NOTES || "",
          PUBLISHER_EMAIL: selectedPublisher?.EMAILS?.[0] || "",
          IS_PROMOTIONAL_EK: false,
          IS_EXPLICIT_CONTENT: !!order?.EXPLICIT_CONTENT,
          PACKAGE_ID: "",
          PUBLISHER_ID: selectedPublisher?.PUBLISHER_ID || "",
          SYNC_BUYING_PRICE: true,
        }}
        validationSchema={FinishOrderSchema}
        onSubmit={handleSubmit}
        onInvalidSubmit={(values: any, { errors }: any) => {
          console.log("Form submission failed due to validation errors:");
          console.log("Values:", values);
          console.log("Errors:", errors);
        }}
        innerRef={formikForm}
      >
        {({
          setFieldValue,
          values,
          errors,
          isValid,
          isSubmitting,
          touched,
        }) => {
          // Debug logging
          console.log("Formik render - values:", values);
          console.log("Formik render - errors:", errors);
          console.log("Formik render - isValid:", isValid);
          console.log("Formik render - isSubmitting:", isSubmitting);
          console.log("Formik render - touched:", touched);

          // Use the EK value from Formik as the final buying price
          const finalBuyingPrice = Number(values.EK) || 0;

          const margin = finalBuyingPrice ? sellPrice - finalBuyingPrice : null;
          const marginPercentage =
            finalBuyingPrice && sellPrice
              ? Math.round(((sellPrice - finalBuyingPrice) / sellPrice) * 100)
              : null;

          return (
            <Form>
              <div className="grid grid-cols-2 gap-y-[12px] gap-x-[18px]">
                {/* Publisher select Input*/}
                <div className="col-span-2">
                  <div className="mb-2 flex justify-between">
                    <label
                      htmlFor="PUBLISHER_EMAIL"
                      className="text-[15px] leading-24 text-content"
                    >
                      <span>Select Publisher</span>
                      <Tooltip title="Selecting a publisher is mandatory to deliver the order. If the publisher is not listed, please add them using the 'Manage Publishers' link.">
                        <InfoCircleIcon className="inline-block ml-1" />
                      </Tooltip>
                    </label>
                    <Link
                      href={`/admin/products/${encodeURIComponent(order?.PRODUCT || "")}`}
                      target="_blank"
                    >
                      <span className="text-sm text-blue-600">
                        Manage Publishers
                      </span>
                    </Link>
                  </div>
                  <Select
                    style={{ width: "100%", height: 64 }}
                    value={values.PUBLISHER_ID || undefined}
                    onChange={(val, option) => {
                      console.log("Select onChange triggered with:", val);
                      const publisher = publishers?.find(
                        (p) => p.PUBLISHER_ID === val
                      );
                      console.log("Found publisher:", publisher);

                      // Update both states
                      setSelectedPublisher(publisher);
                      setFieldValue("PUBLISHER_ID", val || "");

                      if (publisher) {
                        // Set the publisher email (required field)
                        setFieldValue(
                          "PUBLISHER_EMAIL",
                          publisher?.EMAILS?.[0] || ""
                        );
                        setFieldValue(
                          "EK",
                          order?.EXPLICIT_CONTENT
                            ? publisher?.EXPLICIT_BUYING_PRICE || 0
                            : publisher?.BUYING_PRICE || 0
                        );
                        fetchPackages(publisher?.PUBLISHER_ID);
                      } else {
                        // Clear publisher email when no publisher selected
                        setFieldValue("PUBLISHER_EMAIL", "");
                      }
                    }}
                    placeholder="Select Publisher"
                    className="w-full"
                    optionLabelProp="data-label"
                    loading={isPublishersLoading}
                    disabled={isPublishersLoading}
                    allowClear
                  >
                    {publishers?.map((publisher, idx) => (
                      <Select.Option
                        value={publisher?.PUBLISHER_ID}
                        key={idx}
                        data-label={<PublisherInfo publisher={publisher} />}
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
                {/* Package select Input*/}
                <div className="col-span-2">
                  <div className="mb-2 block">
                    <label
                      htmlFor="PUBLISHER_EMAIL"
                      className="text-[15px] leading-24 text-content"
                    >
                      <span>Select Package (Optional)</span>
                      <Tooltip title="Selecting a package here will override the buying price (EK) based on the package details.">
                        <InfoCircleIcon className="inline-block ml-1" />
                      </Tooltip>
                    </label>
                  </div>
                  <Select
                    style={{ width: "100%", height: 64 }}
                    value={values.PACKAGE_ID || undefined}
                    onChange={(val) => {
                      setFieldValue("PACKAGE_ID", val);
                      const pkg = packages.find((p) => p.ID === val) ?? null;
                      setFieldValue("IS_PROMOTIONAL_EK", !!pkg);
                      // Calculate EK based on selected package
                      let computedEK = order?.EXPLICIT_CONTENT
                        ? selectedPublisher?.EXPLICIT_BUYING_PRICE
                        : selectedPublisher?.BUYING_PRICE;
                      if (pkg) {
                        if (pkg.TYPE === "quantity" && pkg.PER_QUANTITY_COST) {
                          computedEK = pkg.PER_QUANTITY_COST;
                        } else if (
                          pkg.TYPE === "amount" &&
                          pkg.AMOUNT_DISCOUNT_FACTOR
                        ) {
                          computedEK = Number(
                            (computedEK * pkg.AMOUNT_DISCOUNT_FACTOR).toFixed(2)
                          );
                        }
                      }
                      setFieldValue("EK", computedEK ?? 0);
                    }}
                    placeholder={
                      isPackagesLoading
                        ? "Loading Packages..."
                        : "Select Package"
                    }
                    className="w-full"
                    optionLabelProp="data-label"
                    loading={isPackagesLoading}
                    disabled={isPackagesLoading}
                    allowClear
                  >
                    {packages?.map((pkg, idx) => (
                      <Select.Option
                        value={pkg?.ID}
                        key={idx}
                        data-label={<PackageInfo pkg={pkg} />}
                      >
                        <PackageInfo pkg={pkg} />
                      </Select.Option>
                    ))}
                  </Select>
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="PACKAGE_ID"
                    component="div"
                    className="text-xs pl-2 pt-1.5 text-red-500 text-12"
                  />
                </div>
                {/* Backlink url Input*/}
                <div className="col-span-2">
                  <div className="mb-2 block">
                    <label
                      htmlFor="ORDER_BACKLINK"
                      className="text-[15px] leading-24 text-content"
                    >
                      <span>Backlink delivery URL</span>
                      <Tooltip title="Please provide the exact URL where the backlink has been placed. This is important for our records and for the customer to verify the delivery.">
                        <InfoCircleIcon className="inline-block ml-1" />
                      </Tooltip>
                    </label>
                  </div>
                  <Field name="ORDER_BACKLINK">
                    {({ field, meta }: { field: any; meta: any }) => {
                      return (
                        <StyledInput
                          {...field}
                          type="text"
                          id="ORDER_BACKLINK"
                          placeholder="https://www.untitledui.com/blog"
                          className="text-14 py-2.5 w-full rounded-md border-gray-300 focus:border-gray-500"
                          suffix={
                            !values.ORDER_BACKLINK ||
                            values.ORDER_BACKLINK.trim() ===
                              "" ? null : isValidUrl(values.ORDER_BACKLINK) ===
                              true ? (
                              <CheckCircleIcon className="w-5 h-5 text-green-500" />
                            ) : (
                              <XMarkIcon className="text-red-500 w-5 h-5" />
                            )
                          }
                        />
                      );
                    }}
                  </Field>
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="ORDER_BACKLINK"
                    component="div"
                    className="text-xs pl-2 pt-1.5 text-red-500 text-12"
                  />
                </div>
                {/* Buying Price Input*/}
                <div className="col-span-2">
                  <div className="mb-2 block">
                    <label
                      htmlFor="EK"
                      className="text-[15px] leading-24 text-content"
                    >
                      <span>Buying Price</span>
                      <Show IF={order.EXPLICIT_CONTENT}>
                        <span> (Explicit)</span>
                      </Show>
                      <Tooltip title="The buying price is the price you pay to publisher for the product.">
                        <InfoCircleIcon className="inline-block ml-1" />
                      </Tooltip>
                    </label>
                  </div>
                  <Field
                    as={Input}
                    type="number"
                    id="EK"
                    name="EK"
                    placeholder="0"
                    className="text-14 py-2.5 w-full rounded-md border-gray-300 focus:border-gray-500"
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{m}</div>
                    )}
                    name="EK"
                    component="div"
                    className="text-xs pl-2 pt-1.5 text-red-500 text-12"
                  />
                </div>

                {/* Sell Price &  Margin */}
                <div className="col-span-2 flex justify-between gap-6 bg-gray-50 px-4 py-4 my-2 rounded">
                  <div className="flex items-center">
                    <Tooltip title="Sell Price is the total price which includes price & extras price that you are charging your customer for this order.">
                      <div>
                        <span>Sell Price</span>
                        <Show IF={order.EXPLICIT_CONTENT}>
                          <span> (Explicit)</span>
                        </Show>
                        <span>:</span>
                      </div>
                    </Tooltip>
                    <span className="font-semibold ml-2 text-blue-500">
                      {sellPrice} €
                    </span>
                  </div>
                  <div>
                    <Tooltip title="Margin is the difference between your sell price and the buying price (costs) you are paying to the publisher for this order.">
                      <span>Margin:</span>
                    </Tooltip>
                    <span
                      className={cn("font-semibold ml-2", {
                        "text-red-500": Number(margin) < 0,
                        "text-green-500": Number(margin) > 0,
                      })}
                    >
                      {margin ? `${margin.toFixed(2)} €` : "N/A"}
                    </span>
                  </div>
                  <div>
                    <span>Margin (%):</span>
                    <span
                      className={cn("font-semibold ml-2", {
                        "text-red-500": Number(marginPercentage) < 0,
                        "text-green-500": Number(marginPercentage) > 0,
                      })}
                    >
                      {marginPercentage ? `${marginPercentage}%` : "N/A"}
                    </span>
                  </div>
                </div>

                {/* Checkboxes */}
                <div className="col-span-2 mb-2 flex justify-between">
                  {/* Promotional */}
                  <div className="flex items-center gap-2 my-2">
                    <Field
                      as={Checkbox}
                      name="IS_PROMOTIONAL_EK"
                      checked={values.IS_PROMOTIONAL_EK}
                      onChange={() =>
                        setFieldValue(
                          "IS_PROMOTIONAL_EK",
                          !values.IS_PROMOTIONAL_EK
                        )
                      }
                    />
                    <Tooltip title="By checking this box, this order and its cost will be marked as promotion / discounted. Which currently does not effect anything, just for records that the we got an offer/promotion on this link from publishers">
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor="IS_PROMOTIONAL_EK"
                          className="text-[15px] leading-24 text-content"
                        >
                          Promotional
                        </label>
                        <ExclamationCircleOutlined />
                      </div>
                    </Tooltip>
                  </div>
                  {/* Sync Price */}
                  <div className="flex items-center gap-2 my-2">
                    <Field
                      as={Checkbox}
                      name="SYNC_BUYING_PRICE"
                      checked={values.SYNC_BUYING_PRICE}
                      onChange={() =>
                        setFieldValue(
                          "SYNC_BUYING_PRICE",
                          !values.SYNC_BUYING_PRICE
                        )
                      }
                    />
                    <Tooltip
                      title={`By checking this box, the ${
                        order?.EXPLICIT_CONTENT ? "explicit" : ""
                      } buying price of the product will be updated for the selected publisher`}
                    >
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor="SYNC_BUYING_PRICE"
                          className="text-[15px] leading-24 text-content"
                        >
                          <span>Update Buying Price</span>
                          <Show IF={order.EXPLICIT_CONTENT}>
                            <span> (Explicit)</span>
                          </Show>
                        </label>
                        <ExclamationCircleOutlined />
                      </div>
                    </Tooltip>
                  </div>
                </div>

                <div className="col-span-2 grid grid-cols-3 py-2">
                  <div className="flex justify-center">
                    <Show IF={!isSellPriceInputVisible}>
                      <button
                        className="text-blue-600"
                        type="button"
                        onClick={() => {
                          setIsSellPriceInputVisible(!isSellPriceInputVisible);
                          setIsNotesInputVisible(false);
                        }}
                      >
                        Edit sell price
                      </button>
                    </Show>
                  </div>

                  <div className="flex justify-center">
                    <Show IF={!isNotesInputVisible}>
                      <button
                        className="text-blue-600"
                        type="button"
                        onClick={() => {
                          setIsNotesInputVisible(!isNotesInputVisible);
                          setIsSellPriceInputVisible(false);
                        }}
                      >
                        Add notes
                      </button>
                    </Show>
                  </div>

                  <div className="flex justify-center">
                    <Link
                      href={`/admin/products/${encodeURIComponent(order?.PRODUCT || "")}/edit`}
                      target="_blank"
                    >
                      <button type="button" className="text-sm text-blue-600">
                        Edit Product
                      </button>
                    </Link>
                  </div>
                </div>

                {/* Sell price input */}
                <Show IF={isSellPriceInputVisible}>
                  <div className="col-span-2 border px-4 py-4 rounded bg-gray-50 relative">
                    <div className="absolute top-4 right-4">
                      <button
                        className="text-gray-500 hover:text-gray-700"
                        type="button"
                        onClick={() => setIsSellPriceInputVisible(false)}
                      >
                        <XMarkIcon className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="mb-2 flex items-center gap-4">
                      <label
                        htmlFor="PRICE"
                        className="text-[15px] leading-24 text-content"
                      >
                        <Tooltip
                          title={`Set a new sell price for this product. Profit will be recalculated based on the new sell price you set here & the buying price of the product from the publisher you selected & the package if selected.`}
                        >
                          <Show IF={!order.EXPLICIT_CONTENT}>
                            <>
                              <span>Sell price (new)</span>
                              <ExclamationCircleOutlined className="ml-1" />
                            </>
                          </Show>
                          <Show IF={order.EXPLICIT_CONTENT}>
                            <span>
                              <span>Explicit Sell price (new)</span>
                              <ExclamationCircleOutlined className="ml-1" />
                            </span>
                          </Show>
                        </Tooltip>
                      </label>

                      <CompetitorsPopup domain={order.PRODUCT} />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="col-span-1">
                        <Field
                          as={Input}
                          type="number"
                          id="PRICE"
                          name="PRICE"
                          placeholder="0"
                          className="text-14 py-2.5 w-full rounded-md border-gray-300 focus:border-gray-500 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
                        />
                      </div>
                      <div className="col-span-2 flex justify-between items-center">
                        {(() => {
                          // Calculate new margin and margin % based on PRICE field
                          const newSellPrice = Number(values.PRICE) || 0;
                          let newMargin = null;
                          let newMarginPercent = null;

                          // Use the EK value from Formik as the buying price
                          const newBuyingPrice = Number(values.EK) || 0;

                          if (newBuyingPrice) {
                            newMargin = newSellPrice - newBuyingPrice;
                            newMarginPercent = newBuyingPrice
                              ? Math.round(
                                  ((newSellPrice - newBuyingPrice) /
                                    newSellPrice) *
                                    100
                                )
                              : null;
                          }
                          return (
                            <>
                              <div className="text-sm text-gray-500">
                                <span>New Margin: </span>
                                <span
                                  className={cn({
                                    "text-red-500": Number(newMargin) < 0,
                                    "text-green-500": Number(newMargin) > 0,
                                  })}
                                >
                                  {newMargin !== null
                                    ? `${newMargin.toFixed(2)} €`
                                    : "N/A"}
                                </span>
                              </div>
                              <div className="text-sm text-gray-500">
                                <span>New Margin (%): </span>
                                <span
                                  className={cn({
                                    "text-red-500":
                                      Number(newMarginPercent) < 0,
                                    "text-green-500":
                                      Number(newMarginPercent) > 0,
                                  })}
                                >
                                  {newMarginPercent !== null
                                    ? `${newMarginPercent}%`
                                    : "N/A"}
                                </span>
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    </div>
                    <ErrorMessage
                      render={(m) => (
                        <div className="text-14 p-1 text-red-500">{m}</div>
                      )}
                      name="PRICE"
                      component="div"
                      className="text-xs pl-2 pt-1.5 text-red-500 text-12"
                    />
                  </div>
                </Show>

                {/* Notes Input */}
                <Show IF={isNotesInputVisible}>
                  <div className="col-span-2 border px-4 py-4 rounded bg-gray-50 relative">
                    <div className="absolute top-4 right-4">
                      <button
                        className="text-gray-500 hover:text-gray-700"
                        type="button"
                        onClick={() => setIsNotesInputVisible(false)}
                      >
                        <XMarkIcon className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="mb-2 block">
                      <label
                        htmlFor="PUBLISHER_REQUIREMENTS"
                        className="text-[15px] leading-24 text-content"
                      >
                        Notes (Optional)
                      </label>
                    </div>
                    <Field
                      as="textarea"
                      rows={3}
                      type="text"
                      id="PUBLISHER_REQUIREMENTS"
                      name="PUBLISHER_REQUIREMENTS"
                      placeholder="Need this and that..."
                      className="text-14 py-2.5 w-full rounded-md border-gray-300 focus:border-gray-500 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
                    />
                    <ErrorMessage
                      render={(m) => (
                        <div className="text-14 p-1 text-red-500">{m}</div>
                      )}
                      name="PUBLISHER_REQUIREMENTS"
                      component="div"
                      className="text-xs pl-2 pt-1.5 text-red-500 text-12"
                    />
                  </div>
                </Show>
              </div>
            </Form>
          );
        }}
      </Formik>
    </Modal>
  );
}

import {
  CheckSquareIcon,
  EditIcon,
  InfoCircleIcon,
  OrdersColorfulIcon,
  PlusSquareIcon,
  XIcon,
} from "@/components/Icons";
import { CustomizePackageOrderSchema } from "@/schema/order";
import { IOrderDetails } from "@/types/order";
import Axios from "@/utils/axios";
import { generateArr } from "@/utils/functions";
import { Collapse, Input, message, Spin } from "antd";
import clsx from "clsx";
import { Checkbox, ModalProps } from "flowbite-react";
import { ErrorMessage, Field, FieldArray, Form, Formik } from "formik";
import { useEffect, useState } from "react";
import FormButton from "../../Customized/FormButton";
import CustomTooltip from "../../Customized/Tooltip";
import DrawerModal from "../Others/DrawerModal";
import Datepicker from "react-tailwindcss-datepicker";
import { useTranslations } from "next-intl";
import Spinner from "@/components/Customized/Spinner";
import { cn } from "@/utils/cn";

const { TextArea } = Input;

interface BrandMentionsOrderCustomizeModalProps extends ModalProps {
  order: IOrderDetails;
  onCustomizeComplete: (updatedOrder: IOrderDetails, close?: boolean) => void;
}

type DetailObject = {
  ANCHOR_TEXT: string;
  A_DDITIONAL_INFORMATION: string;
  DUE_ON?: string;
};

export default function BrandMentionsOrderCustomizeModal({
  order,
  onCustomizeComplete,
  ...props
}: BrandMentionsOrderCustomizeModalProps) {
  // State for per-fulfillment publication scheduling
  const [chooseDueOnArr, setChooseDueOnArr] = useState<boolean[]>([]);
  const [dateValueArr, setDateValueArr] = useState<any[]>([]);
  const t = useTranslations("CustomizeBrandMentionsOrder");
  const [loading, setLoading] = useState(true);
  const [initialValue, setInitialValue] = useState<DetailObject[]>([]);
  const [collapseActive, setCollapseActive] = useState("");

  const handleSubmit = async ({ FULFILLMENTS }: any, { resetForm }: any) => {
    // ✅ Prepare Data for Bulk API Call
    let bulkOrders = [];

    for (let i = 0; i < FULFILLMENTS.length; i++) {
      if (order.FULFILLMENTS.length > i) {
        continue;
      }

      const {
        ANCHOR_TEXT,
        ARTICLE_HEADLINE,
        A_DDITIONAL_INFORMATION,
        KEY_MESSAGES,
        TARGET_LINK,
        PRODUCT_SERVICE,
        TARGET_AUDIENCE,
        ...values
      } = FULFILLMENTS[i];

      if (!TARGET_LINK?.trim()) {
        continue;
      }

      let dataToSend: any = {
        ID: order.ID,
        IS_BRAND_MENTIONS: true,
        DUE_ON: "today",
        ...values,
      };

      if (order.BACKLINKS_COUNT === order.FULFILLMENTS?.length + 1) {
        dataToSend.STATUS = "CUSTOMIZED";
      }

      if (ANCHOR_TEXT !== t("Let linkbroker choose anchor text")) {
        dataToSend.ANCHOR_TEXT = ANCHOR_TEXT;
      }

      if (A_DDITIONAL_INFORMATION?.length) {
        dataToSend.ADDITIONAL_INFORMATION = A_DDITIONAL_INFORMATION;
      }

      if (KEY_MESSAGES?.length) {
        dataToSend.KEY_MESSAGES = KEY_MESSAGES;
      }

      if (TARGET_LINK?.length) {
        dataToSend.TARGET_LINK = TARGET_LINK;
      }

      if (ARTICLE_HEADLINE?.length) {
        dataToSend.ARTICLE_HEADLINE = ARTICLE_HEADLINE;
      }

      if (PRODUCT_SERVICE?.length) {
        dataToSend.PRODUCT_SERVICE = PRODUCT_SERVICE;
      }

      if (TARGET_AUDIENCE?.length) {
        dataToSend.TARGET_AUDIENCE = TARGET_AUDIENCE;
      }

      bulkOrders.push(dataToSend);
    }

    // ✅ If No Orders to Send, Exit
    if (bulkOrders.length === 0) {
      return message.error(t("NO_VALID_ORDERS"));
    }

    try {
      // ✅ Send Bulk API Request
      let bulkResponse = await Axios.post(
        "/api/v2/orders/customize-bulk",
        bulkOrders
      );

      if (
        !bulkResponse?.data ||
        !Array.isArray(bulkResponse.data) ||
        bulkResponse.data.length === 0
      ) {
        return message.error(t("SOMETHING_WRONG"));
      }

      // ✅ Handle `get_order()` Response
      let processedOrders = bulkResponse.data; // Now contains full order details

      // ✅ Notify Completion with Full Order List
      resetForm();
      onCustomizeComplete(processedOrders?.[0]);
      message.success(`${t("ORDER_CUSTOMIZED")}`);
    } catch (error) {
      console.error("Error customizing orders:", error);
      message.error(t("SOMETHING_WRONG"));
    }
  };

  useEffect(() => {
    if (loading && order.BACKLINKS_COUNT > 0) {
      let arr = generateArr(order.BACKLINKS_COUNT).map(() => ({
        ANCHOR_TEXT: "",
        TARGET_LINK: "",
        KEY_MESSAGES: "",
        ARTICLE_HEADLINE: "",
        PRODUCT_SERVICE: "",
        TARGET_AUDIENCE: "",
        A_DDITIONAL_INFORMATION: "",
        DUE_ON: "today",
      }));

      for (let i = 0; i < order.FULFILLMENTS.length; i++) {
        const { ANCHOR_TEXT, ADDITIONAL_INFORMATION, DUE_ON } =
          order.FULFILLMENTS[i];
        arr[i] = {
          ANCHOR_TEXT: ANCHOR_TEXT ?? t("Let linkbroker choose anchor text"),
          TARGET_LINK: "",
          KEY_MESSAGES: "",
          ARTICLE_HEADLINE: "",
          PRODUCT_SERVICE: "",
          TARGET_AUDIENCE: "",
          A_DDITIONAL_INFORMATION: ADDITIONAL_INFORMATION as string,
          DUE_ON: DUE_ON ?? "today",
        };
      }

      setInitialValue(arr);
      setLoading(false);
      setCollapseActive(order.FULFILLMENTS.length + "");

      setChooseDueOnArr(Array(Number(order.BACKLINKS_COUNT)).fill(false));
      setDateValueArr(Array(Number(order.BACKLINKS_COUNT)).fill(null));
    }
  }, [loading, order]);

  useEffect(() => {
    if (!loading) setLoading(true);
  }, [order.FULFILLMENTS?.length]);

  return (
    <DrawerModal open={props.show} onClose={props.onClose}>
      <article className="py-8 px-10 bg-white rounded-md relative w-full max-w-[695px] pb-10 flex flex-col overflow-y-auto h-full">
        <header className="flex items-center">
          <OrdersColorfulIcon className="h-[40px] w-[40px]" />

          <div className="flex-1 ml-5 font-semibold text-content">
            <div className="text-20 leading-[30px]">{t("Customize Order")}</div>
          </div>

          <button
            onClick={props.onClose}
            className="h-[32px] w-[32px] rounded-md flex justify-center items-center text-content text-16 font-medium bg-secondary hover:opacity-70"
          >
            <XIcon className="h-[16px] w-[16px] text-primary" />
          </button>
        </header>

        <hr className="mb-6 h-[1px] mt-6 border-outline-2" />

        {loading || initialValue.length === 0 ? (
          <div className="flex items-center justify-center h-[60vh]">
            <Spinner />
          </div>
        ) : (
          <Formik
            initialValues={{
              FULFILLMENTS: initialValue,
            }}
            validationSchema={CustomizePackageOrderSchema}
            onSubmit={handleSubmit}
          >
            {({ values, errors, isSubmitting, setFieldValue }) => (
              <Form>
                <FieldArray
                  name="FULFILLMENTS"
                  render={({ move, swap, push, insert, unshift, pop }) => (
                    <Collapse
                      ghost
                      accordion
                      activeKey={collapseActive}
                      onChange={(key) => {
                        // key can be string or string[]
                        if (Array.isArray(key)) {
                          setCollapseActive(key[0] || "");
                        } else {
                          setCollapseActive(key || "");
                        }
                      }}
                      defaultActiveKey={order.FULFILLMENTS.length.toString()}
                    >
                      {values.FULFILLMENTS.map((item, index) => (
                        <Collapse.Panel
                          collapsible={
                            index < order.FULFILLMENTS?.length
                              ? "disabled"
                              : undefined
                          }
                          showArrow={false}
                          key={index}
                          forceRender
                          header={
                            <div className="flex items-center justify-between">
                              <div className="text-14 font-medium text-[#475467]">
                                {index + 1}. Brand Mentions
                              </div>
                              {index < order.FULFILLMENTS?.length ? (
                                <div className="h-[38px] w-[38px] rounded-md bg-[#E9F8EF] flex items-center justify-center">
                                  <CheckSquareIcon className="h-[18px] w-[18px]" />
                                </div>
                              ) : collapseActive === index.toString() ? (
                                <div className="h-[38px] w-[38px] rounded-md bg-[#EEF4FF] flex items-center justify-center">
                                  <EditIcon className="h-[18px] w-[18px]" />
                                </div>
                              ) : (
                                <div className="h-[38px] w-[38px] rounded-md bg-secondary flex items-center justify-center">
                                  <PlusSquareIcon className="h-[18px] w-[18px]" />
                                </div>
                              )}
                            </div>
                          }
                        >
                          <div className="grid grid-cols-1 gap-5">
                            {/* Brand name */}
                            <div>
                              <Field
                                as={Input}
                                type="text"
                                id="ANCHOR_TEXT"
                                name={`FULFILLMENTS.${index}.ANCHOR_TEXT`}
                                placeholder={`${t("Brand Name")}*`}
                                className="h-[44px] px-[14px] w-full rounded-lg border  border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
                                suffix={
                                  <CustomTooltip
                                    content={t(
                                      "Which brand should be mentioned?"
                                    )}
                                  >
                                    <InfoCircleIcon />
                                  </CustomTooltip>
                                }
                              />
                              <ErrorMessage
                                render={(m) => (
                                  <div className="text-14 p-1 text-red-500">
                                    {t(m)}
                                  </div>
                                )}
                                name={`FULFILLMENTS.${index}.ANCHOR_TEXT`}
                                component="div"
                                className="text-14 p-1 text-red-500"
                              />
                            </div>
                            {/* Product / Service */}
                            <div>
                              <Field
                                as={Input}
                                type="text"
                                id="PRODUCT_SERVICE"
                                name={`FULFILLMENTS.${index}.PRODUCT_SERVICE`}
                                placeholder={`${t("Product / Service")}*`}
                                className="h-[44px] px-[14px] w-full rounded-lg border border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
                                suffix={
                                  <CustomTooltip
                                    content={t(
                                      "What do you offer? (One sentence is enough)"
                                    )}
                                  >
                                    <InfoCircleIcon />
                                  </CustomTooltip>
                                }
                              />
                              <ErrorMessage
                                render={(m) => (
                                  <div className="text-14 p-1 text-red-500">
                                    {t(m)}
                                  </div>
                                )}
                                name={`FULFILLMENTS.${index}.PRODUCT_SERVICE`}
                                component="div"
                                className="text-14 p-1 text-red-500"
                              />
                            </div>
                            {/* Target Link */}
                            <div>
                              <Field
                                as={Input}
                                type="text"
                                id="TARGET_LINK"
                                name={`FULFILLMENTS.${index}.TARGET_LINK`}
                                placeholder={`${t("Target Link")}*`}
                                className="h-[44px] px-[14px] w-full rounded-lg border border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
                                suffix={
                                  <CustomTooltip
                                    content={t("Which URL should be included?")}
                                  >
                                    <InfoCircleIcon />
                                  </CustomTooltip>
                                }
                              />
                              <ErrorMessage
                                render={(m) => (
                                  <div className="text-14 p-1 text-red-500">
                                    {t(m)}
                                  </div>
                                )}
                                name={`FULFILLMENTS.${index}.TARGET_LINK`}
                                component="div"
                                className="text-14 p-1 text-red-500"
                              />
                            </div>
                            {/* USPs / Key Messages */}
                            <div>
                              <Field
                                as={Input}
                                type="text"
                                id="KEY_MESSAGES"
                                name={`FULFILLMENTS.${index}.KEY_MESSAGES`}
                                placeholder={`${t("USPs / Key Messages")}*`}
                                className="h-[44px] px-[14px] w-full rounded-lg border border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
                                suffix={
                                  <CustomTooltip
                                    content={t(
                                      "What should be highlighted about your brand?"
                                    )}
                                  >
                                    <InfoCircleIcon />
                                  </CustomTooltip>
                                }
                              />
                              <ErrorMessage
                                render={(m) => (
                                  <div className="text-14 p-1 text-red-500">
                                    {t(m)}
                                  </div>
                                )}
                                name={`FULFILLMENTS.${index}.KEY_MESSAGES`}
                                component="div"
                                className="text-14 p-1 text-red-500"
                              />
                            </div>
                            {/* Article Headline */}
                            <div>
                              <Field
                                as={Input}
                                type="text"
                                id="ARTICLE_HEADLINE"
                                name={`FULFILLMENTS.${index}.ARTICLE_HEADLINE`}
                                placeholder={`${t("Topic")}*`}
                                className="h-[44px] px-[14px] w-full rounded-lg border border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
                                suffix={
                                  <CustomTooltip
                                    content={t(
                                      "What should the article be about?"
                                    )}
                                  >
                                    <InfoCircleIcon />
                                  </CustomTooltip>
                                }
                              />
                              <ErrorMessage
                                render={(m) => (
                                  <div className="text-14 p-1 text-red-500">
                                    {t(m)}
                                  </div>
                                )}
                                name={`FULFILLMENTS.${index}.ARTICLE_HEADLINE`}
                                component="div"
                                className="text-14 p-1 text-red-500"
                              />
                            </div>
                            {/* Target Audience */}
                            <div>
                              <Field
                                as={Input}
                                type="text"
                                id="TARGET_AUDIENCE"
                                name={`FULFILLMENTS.${index}.TARGET_AUDIENCE`}
                                placeholder={`${t("Target Audience")}*`}
                                className="h-[44px] px-[14px] w-full rounded-lg border border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
                                suffix={
                                  <CustomTooltip
                                    content={t(
                                      "Who is the product intended for?"
                                    )}
                                  >
                                    <InfoCircleIcon />
                                  </CustomTooltip>
                                }
                              />
                              <ErrorMessage
                                render={(m) => (
                                  <div className="text-14 p-1 text-red-500">
                                    {t(m)}
                                  </div>
                                )}
                                name={`FULFILLMENTS.${index}.TARGET_AUDIENCE`}
                                component="div"
                                className="text-14 p-1 text-red-500"
                              />
                            </div>
                            {/* Comments / Important Notes (optional) */}
                            <div>
                              <Field
                                as={TextArea}
                                rows={3}
                                id="A_DDITIONAL_INFORMATION"
                                name={`FULFILLMENTS.${index}.A_DDITIONAL_INFORMATION`}
                                placeholder={t(
                                  "Comments / Important Notes (optional)"
                                )}
                                className="min-h-[44px] px-[14px] w-full rounded-lg border border-outline-1 text-[15px] text-gray-500"
                              />
                              <ErrorMessage
                                render={(m) => (
                                  <div className="text-14 p-1 text-red-500">
                                    {t(m)}
                                  </div>
                                )}
                                name={`FULFILLMENTS.${index}.A_DDITIONAL_INFORMATION`}
                                component="div"
                                className="text-14 p-1 text-red-500"
                              />
                            </div>
                            {/* Publication */}
                            <div>
                              <div className="text-14 -mt-2 leading-20 text-gray-700 font-medium">
                                {t("Publication")}*
                              </div>
                              <div className="mt-3 grid grid-cols-2 gap-5">
                                <div
                                  onClick={() => {
                                    let arr = [...dateValueArr];
                                    arr[index] = null;
                                    setDateValueArr(arr);

                                    let chooseArr = [...chooseDueOnArr];
                                    chooseArr[index] = false;
                                    setChooseDueOnArr(chooseArr);

                                    setFieldValue(
                                      `FULFILLMENTS.${index}.DUE_ON`,
                                      "today"
                                    );
                                  }}
                                  className={cn(
                                    "h-[44px] cursor-pointer flex justify-between items-center border border-gray-200 rounded-md text-[13px] px-[16px] text-[#667085] transition-all",
                                    {
                                      "opacity-60": chooseDueOnArr[index],
                                    }
                                  )}
                                >
                                  <span>{t("As soon as possible")}</span>
                                  <Checkbox
                                    checked={!chooseDueOnArr[index]}
                                    className="bg-white h-[14px] w-[14px] rounded border border-gray-300  focus:ring-0 focus:ring-offset-0 text-primary"
                                    // theme={{
                                    //   root: {
                                    //     base: "h-[14px] w-[14px] rounded border border-gray-300 bg-gray-100 focus:ring-0 focus:ring-offset-0 text-primary",
                                    //   },
                                    // }}
                                  />
                                </div>
                                <div>
                                  <div
                                    onClick={() => {
                                      let chooseArr = [...chooseDueOnArr];
                                      chooseArr[index] = true;
                                      setChooseDueOnArr(chooseArr);

                                      if (
                                        values.FULFILLMENTS[index].DUE_ON ===
                                        "today"
                                      ) {
                                        setFieldValue(
                                          `FULFILLMENTS.${index}.DUE_ON`,
                                          ""
                                        );
                                      }

                                      document
                                        .getElementsByClassName("picker-toggle")
                                        [index] // @ts-ignore
                                        .click();
                                    }}
                                    className={cn(
                                      "h-[44px] cursor-pointer flex justify-between items-center border border-gray-200 rounded-md text-[13px] px-[16px] text-[#667085] transition-all"
                                    )}
                                  >
                                    <div
                                      className="flex-1 w-full h-full flex items-center"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        let chooseArr = [...chooseDueOnArr];
                                        chooseArr[index] = true;
                                        setChooseDueOnArr(chooseArr);
                                      }}
                                    >
                                      <Datepicker
                                        popoverDirection="down"
                                        useRange={false}
                                        value={dateValueArr[index] || null}
                                        asSingle
                                        readOnly
                                        toggleClassName="picker-toggle"
                                        onChange={(val: any, e) => {
                                          if (val && val.startDate) {
                                            let arr = [...dateValueArr];
                                            arr[index] = val;
                                            setDateValueArr(arr);

                                            setFieldValue(
                                              `FULFILLMENTS.${index}.DUE_ON`,
                                              val.startDate
                                            );
                                            let chooseArr = [...chooseDueOnArr];
                                            chooseArr[index] = true;
                                            setChooseDueOnArr(chooseArr);
                                          }
                                        }}
                                        placeholder={t("Schedule publication")}
                                        inputClassName={cn(
                                          "border-transparent focus:border-transparent focus:ring-0 flex-1 border-0 p-0 w-full text-14 focus:outline-none outline-none border-none text-left h-full cursor-pointer text-gray-700 font-medium placeholder:text-[#667085] bg-transparent",
                                          {
                                            "opacity-60":
                                              !chooseDueOnArr[index],
                                          }
                                        )}
                                        containerClassName="relative w-full text-gray-700 picker-container flex items-center h-full"
                                        toggleIcon={() => <></>}
                                        minDate={new Date()}
                                      />
                                    </div>
                                    <Checkbox
                                      checked={chooseDueOnArr[index]}
                                      className="bg-white h-[14px] w-[14px] rounded border border-gray-300  focus:ring-0 focus:ring-offset-0 text-primary"
                                      //   theme={{
                                      //     root: {
                                      //       base: "h-[14px] w-[14px] rounded border border-gray-300 bg-gray-100 focus:ring-0 focus:ring-offset-0 text-primary",
                                      //     },
                                      //   }}
                                    />
                                  </div>
                                  <ErrorMessage
                                    render={(m) => (
                                      <div className="text-14 p-1 text-red-500">
                                        {t(m)}
                                      </div>
                                    )}
                                    name={`FULFILLMENTS.${index}.DUE_ON`}
                                    component="div"
                                    className="text-14 p-1 text-red-500"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </Collapse.Panel>
                      ))}
                    </Collapse>
                  )}
                />

                <div
                  className={cn("mt-5 w-full grid grid-cols-2 gap-3 px-4")}
                >
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={props.onClose}
                    className="text-[15px] w-full min-h-[40px] h-[40px] flex-1 bg-secondary text-[#667085] font-normal rounded-md hover:opacity-70"
                  >
                    {t("Cancel")}
                  </button>

                  <FormButton
                    type="submit"
                    className="text-[15px] w-full min-h-[40px] h-[40px] flex-1 bg-[#4BC34B] font-semibold rounded-md text-white hover:opacity-70"
                    loading={isSubmitting}
                    // disabled={order.FULFILLMENTS?.length === order.BACKLINKS_COUNT}
                  >
                    {t("Send now!")}
                  </FormButton>
                </div>
              </Form>
            )}
          </Formik>
        )}
      </article>
    </DrawerModal>
  );
}

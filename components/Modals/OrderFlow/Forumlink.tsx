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
import { Collapse, Input, message } from "antd";
import { cn } from "@/utils/cn";
import { Checkbox, ModalProps, Spinner } from "flowbite-react";
import { ErrorMessage, Field, FieldArray, Form, Formik } from "formik";
import useTranslation from "next-translate/useTranslation";
import { useEffect, useState } from "react";
import FormButton from "../../Customized/FormButton";
import CustomTooltip from "../../Customized/Tooltip";
import DrawerModal from "../Others/DrawerModal";

interface LinkPackageOrderModalProps extends ModalProps {
  order: IOrderDetails;
  onCustomizeComplete: (updatedOrder: IOrderDetails, close?: boolean) => void;
}

type DetailObject = {
  TARGET_LINK: string;
  ANCHOR_TEXT: string;
  A_DDITIONAL_INFORMATION: string;
};

export default function LinkPackageOrderModal({
  order,
  onCustomizeComplete,
  ...props
}: LinkPackageOrderModalProps) {
  const { t, lang } = useTranslation("global");
  const general = useTranslation("global");
  const [loading, setLoading] = useState(true);
  const [initialValue, setInitialValue] = useState<DetailObject[]>([]);
  const [collapseActive, setCollapseActive] = useState("");

  const handleSubmit = async ({ FULFILLMENTS }: any, { resetForm }: any) => {
    let lastOrderResp = order;

    for (let i = 0; i < FULFILLMENTS.length; i++) {
      if (order.FULFILLMENTS.length > i) {
        continue;
      }

      const { A_DDITIONAL_INFORMATION, ANCHOR_TEXT, TARGET_LINK, ...values } =
        FULFILLMENTS[i];

      if (ANCHOR_TEXT === "" || values.TARGET_LINK === "") {
        continue;
      }

      let dataToSend = {
        ID: order.ID,
        IS_LINK_PACKAGE: true,
        TARGET_LINK: TARGET_LINK?.trim(),
        INDEX: i + 1,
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

      let respOrder = await Axios.post(
        "/api/v2/orders/customize",
        dataToSend
      ).then((res) => res.data);

      if (!!!respOrder?.ID) {
        return message.error(t("SOMETHING_WRONG"));
      }

      lastOrderResp = respOrder;
    }

    resetForm();
    onCustomizeComplete(lastOrderResp);
    message.success(`${t("ORDER_CUSTOMIZED")}`);
  };

  useEffect(() => {
    if (loading && order.BACKLINKS_COUNT > 0) {
      let arr = generateArr(order.BACKLINKS_COUNT).map(() => ({
        TARGET_LINK: "",
        ANCHOR_TEXT: "",
        A_DDITIONAL_INFORMATION: "",
      }));

      for (let i = 0; i < order.FULFILLMENTS.length; i++) {
        const { TARGET_LINK, ANCHOR_TEXT, ADDITIONAL_INFORMATION } =
          order.FULFILLMENTS[i];
        arr[i] = {
          TARGET_LINK: TARGET_LINK as string,
          ANCHOR_TEXT: ANCHOR_TEXT ?? t("Let linkbroker choose anchor text"),
          A_DDITIONAL_INFORMATION: ADDITIONAL_INFORMATION as string,
        };
      }

      setInitialValue(arr);
      setLoading(false);
      setCollapseActive(order.FULFILLMENTS.length + "");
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
                      defaultActiveKey={order.FULFILLMENTS.length}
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
                                {index + 1}. Backlink
                              </div>
                              {index === order.FULFILLMENTS?.length ? (
                                <div className="h-[38px] w-[38px] rounded-md bg-[#EEF4FF] flex items-center justify-center">
                                  <EditIcon className="h-[18px] w-[18px]" />
                                </div>
                              ) : index < order.FULFILLMENTS?.length ? (
                                <div className="h-[38px] w-[38px] rounded-md bg-[#ECFDF3] flex items-center justify-center">
                                  <CheckSquareIcon className="h-[18px] w-[18px]" />
                                </div>
                              ) : (
                                <div className="h-[38px] w-[38px] rounded-md bg-secondary flex items-center justify-center">
                                  <PlusSquareIcon className="h-[18px] w-[18px]" />
                                </div>
                              )}
                            </div>
                          }
                        >
                          <div className="grid grid-cols-2 gap-5">
                            <div>
                              <Field
                                as={Input}
                                type="text"
                                id="TARGET_LINK"
                                name={`FULFILLMENTS.${index}.TARGET_LINK`}
                                placeholder={`${t("Link target")}*`}
                                className="h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
                                suffix={
                                  <CustomTooltip
                                    content={general.t(
                                      "Which URL do you want your backlink to link to?"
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
                                name={`FULFILLMENTS.${index}.TARGET_LINK`}
                                component="div"
                                className="text-14 p-1 text-red-500"
                              />
                            </div>
                            <div>
                              <Field
                                as={Input}
                                id="ANCHOR_TEXT"
                                name={`FULFILLMENTS.${index}.ANCHOR_TEXT`}
                                disabled={
                                  values.FULFILLMENTS[index].ANCHOR_TEXT ===
                                  t("Let linkbroker choose anchor text")
                                }
                                placeholder={`${t("Anchor text")}*`}
                                suffix={
                                  <CustomTooltip
                                    content={general.t(
                                      "What should the linked keyword be?"
                                    )}
                                  >
                                    <InfoCircleIcon />
                                  </CustomTooltip>
                                }
                                className={cn(
                                  "h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500 transition-all",
                                  {
                                    "opacity-60":
                                      values.FULFILLMENTS[index].ANCHOR_TEXT ===
                                      t("Let linkbroker choose anchor text"),
                                  }
                                )}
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

                            <div>
                              <Field
                                as={Input}
                                rows={3}
                                id="A_DDITIONAL_INFORMATION"
                                name={`FULFILLMENTS.${index}.A_DDITIONAL_INFORMATION`}
                                placeholder={`${t("Comments")}*`}
                                className="min-h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
                                suffix={
                                  <CustomTooltip
                                    content={t("Additional Comments")}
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
                                name={`FULFILLMENTS.${index}.A_DDITIONAL_INFORMATION`}
                                component="div"
                                className="text-14 p-1 text-red-500"
                              />
                            </div>

                            <div className="mt-1 flex gap-3">
                              <Checkbox
                                name="AUTO_CONTENT"
                                onChange={(e) => {
                                  let checked = e.target.checked;
                                  if (checked) {
                                    setFieldValue(
                                      `FULFILLMENTS.${index}.ANCHOR_TEXT`,
                                      t("Let linkbroker choose anchor text")
                                    );
                                  } else {
                                    setFieldValue(
                                      `FULFILLMENTS.${index}.ANCHOR_TEXT`,
                                      ""
                                    );
                                  }
                                }}
                                className="bg-white"
                                theme={{
                                  root: {
                                    base: "mt-0.5 h-[16px] w-[16px] rounded border border-gray-300 bg-gray-100 focus:ring-0 focus:ring-offset-0 text-primary",
                                  },
                                }}
                              />

                              <span className="text-[13px] text-[#667085]">
                                {t("Let linkbroker choose anchor text")}
                              </span>
                            </div>
                          </div>
                        </Collapse.Panel>
                      ))}
                    </Collapse>
                  )}
                />

                <div
                  className={cn(
                    "mt-5 w-full grid grid-cols-2 gap-3 absolute bottom-10 left-0 right-0 px-10"
                  )}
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

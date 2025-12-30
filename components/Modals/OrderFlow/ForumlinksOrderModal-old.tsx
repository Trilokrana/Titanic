import React, { useEffect, useState } from "react";
import { ModalProps } from "flowbite-react";
import Spinner from "@/components/Customized/Spinner";
import { ErrorMessage, Field, FieldArray, Form, Formik } from "formik";
import { IOrder } from "@/types/order";
import { CustomizeForenlinkOrderSchema } from "@/schema/order";
import FormButton from "../../Customized/FormButton";
import {
  CheckSquareIcon,
  EditIcon,
  OrdersColorfulIcon,
  PlusSquareIcon,
  XIcon,
} from "@/components/Icons";
import Axios from "@/utils/axios";
import { cn } from "@/utils/cn";
import { Input } from "antd";
import { generateArr } from "@/utils/functions";
import DrawerModal from "../Others/DrawerModal";
import { useLocale, useTranslations } from "next-intl";
import { useMessage } from "@/hooks/useMessage";

interface ForumlinksOrderModalProps extends ModalProps {
  order: IOrder;
  onCustomizeComplete: (updatedOrder: IOrder, close?: boolean) => void;
}

export default function ForumlinksOrderModal({
  order,
  onCustomizeComplete,
  ...props
}: ForumlinksOrderModalProps) {
  const message = useMessage();
  const t = useTranslations("global");
  const locale = useLocale();
  const [loading, setLoading] = useState(true);
  const [initialValue, setInitialValue] = useState<string[]>([]);

  const handleSubmit = async (
    { DETAILS, ...values }: any,
    { resetForm }: any
  ) => {
    for (let i = 0; i < DETAILS.length; i++) {
      if (order.DETAILS.length > i || !DETAILS[i].length) {
        continue;
      }

      const detail = DETAILS[i];

      let dataToSend = {
        lang: locale,
        ID: order.ID,
        TARGET_LINK: detail?.trim(),
        IS_FORENLINK: true,
        ...values,
      };

      if (order.BACKLINKS_COUNT === order.DETAILS?.length + 1) {
        dataToSend.STATUS = "CUSTOMIZED";
      }

      let { error } = await (
        await Axios.post("/api/v2/orders/customize", dataToSend)
      ).data;

      if (!!error) {
        console.log(error);
        return message.error(error.message);
      }
    }

    resetForm();
    onCustomizeComplete({ ...order });
    message.success(`${t("ORDER_CUSTOMIZED")}`);
  };

  useEffect(() => {
    if (loading && order.BACKLINKS_COUNT > 0) {
      let arr = generateArr(order.BACKLINKS_COUNT).map(() => "");

      for (let i = 0; i < order.DETAILS.length; i++) {
        const detail = order.DETAILS[i];
        arr[i] = detail.TARGET_LINK;
      }

      setInitialValue(arr);
      setLoading(false);
    }
  }, [loading, order]);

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
              DETAILS: initialValue,
            }}
            validationSchema={CustomizeForenlinkOrderSchema}
            onSubmit={handleSubmit}
          >
            {({ values, isSubmitting }) => (
              <Form>
                <div className="h-[calc(100vh-280px)] overflow-y-auto overflow-x-hidden">
                  <FieldArray
                    name="DETAILS"
                    render={({ move, swap, push, insert, unshift, pop }) => (
                      <div className="flex flex-col w-full gap-6">
                        {values.DETAILS.map((friend, index) => (
                          <div className="flex justify-between gap-3">
                            <div className="h-[44px] w-[80px] min-w-[80px] flex items-center whitespace-nowrap text-14 font-medium text-[#475467]">
                              {index + 1}. Backlink
                            </div>

                            <div className="w-full relative">
                              <Field
                                as={Input}
                                type="text"
                                id="TARGET_LINK"
                                placeholder={`${t("Link target")}*`}
                                className="h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
                                name={`DETAILS.${index}`}
                                disabled={index < order.DETAILS?.length}
                              />

                              <ErrorMessage
                                render={(m) => (
                                  <div className="text-14 p-1 text-red-500">
                                    {t(m)}
                                  </div>
                                )}
                                name={`DETAILS.${index}`}
                                component="div"
                                className="text-14 p-1 text-red-500"
                              />
                            </div>

                            {index === order.DETAILS?.length ? (
                              <div className="h-[38px] w-[38px] min-w-[38px] rounded-md bg-[#EEF4FF] flex items-center justify-center">
                                <EditIcon className="h-[18px] w-[18px]" />
                              </div>
                            ) : index < order.DETAILS?.length ? (
                              <div className="h-[38px] w-[38px] min-w-[38px] rounded-md bg-[#ECFDF3] flex items-center justify-center">
                                <CheckSquareIcon className="h-[18px] w-[18px]" />
                              </div>
                            ) : (
                              <div className="h-[38px] w-[38px] min-w-[38px] rounded-md bg-secondary flex items-center justify-center">
                                <PlusSquareIcon className="h-[18px] w-[18px]" />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  />
                </div>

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
                    className="text-[15px] w-full min-h-[40px] h-[40px] flex-1 bg-[#4BC34B] font-semibold rounded-md !text-white hover:opacity-70"
                    loading={isSubmitting}
                    disabled={order.DETAILS?.length === order.BACKLINKS_COUNT}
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

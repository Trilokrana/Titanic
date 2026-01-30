import { FinishOrderSchema, FinishPackageOrderSchema } from "@/schema/order";
import { IFulfillment } from "@/types/order";
import { formatNumber, matchNumbersSoftly } from "@/utils/functions";
import { ChevronDoubleRightIcon } from "@heroicons/react/24/outline";
import { message, ModalProps } from "antd";
import Axios from "@/utils/axios";
import { cn } from "@/utils/cn";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useLocale, useTranslations } from "next-intl";
import React, { useEffect, useRef, useState } from "react";
import Input from "../../Customized/Input";
import Modal from "../../Customized/Modal";
import clsx from "clsx";

interface DeliverOrderModalProps extends ModalProps {
  order: IFulfillment;
  onDone: (order: IFulfillment) => void;
}

export default function DeliverLinkPackageOrderModal({
  order,
  onDone,
  ...props
}: DeliverOrderModalProps) {
  const formikForm = useRef(null) as any;
  const t = useTranslations("global");
  const locale = useLocale();

  const [saving, setSaving] = useState(false);
  const [updatedValues, setUpdatedValues] = useState({} as any);
  const [sellingPriceChanged, setSellingPriceChanged] = useState(false);
  const [showPriceChangeConfirm, setShowPriceChangeConfirm] = useState(false);

  const handleOk1 = () => {
    if (formikForm.current) {
      setUpdatedValues(formikForm?.current?.values);
      if (!sellingPriceChanged) {
        setSaving(true);
      }
      formikForm.current?.handleSubmit();
    }
  };

  const handleOk2 = () => {
    if (!!updatedValues.ORDER_BACKLINK) {
      setSaving(true);
      handleSubmit(updatedValues, { resetForm: () => {} });
    }
  };

  const handleSubmit = async (values: any, { resetForm }: any) => {
    if (sellingPriceChanged && !showPriceChangeConfirm) {
      return setShowPriceChangeConfirm(true);
    }

    // mark saving; callers may also set this before invoking
    setSaving(true);

    try {
      const url =
        order.IS_LINK_PACKAGE ||
        order.IS_FORENLINK ||
        order.IS_COMMUNITY_MENTIONS ||
        order.IS_BRAND_MENTIONS
          ? "/api/admin/order/finish"
          : "/api/v2/fulfillment/deliver-order";

      const payload: Record<string, unknown> = {
        ...values,
        ORDER_ID: order.ID,
        DETAIL_ID: order.DETAIL_ID,
      };
      if (payload.EK !== undefined && payload.EK !== null && payload.EK !== "") {
        payload.EK = Number(payload.EK);
      }
      const resp = await Axios.post(url, payload);

      const data = resp?.data;

      if (!data) {
        console.error("No response data from finish API", { url, resp });
        return message.error("Server did not return a valid response.");
      }

      if (data.error) {
        // API returned an error payload
        console.error("Finish order API error:", data.error);
        return message.error(data.error?.message ?? "Failed to finish order.");
      }

      message.success("Order Finished successfully!");

      // Sync to Asana, but do not block the main flow if Asana fails
      if (
        !order.IS_FORENLINK &&
        !order.IS_COMMUNITY_MENTIONS &&
        !order.IS_BRAND_MENTIONS
      ) {
        try {
          const asanaTaskRes = await Axios.post("/api/asana/update-task", {
            ...values,
            EK: order.IS_LINK_PACKAGE ? undefined : values.EK,
            FULFILLMENT_ID: order.DETAIL_ID,
            STATUS: "FINISHED",
            ORDER_BACKLINK: values?.ORDER_BACKLINK,
            TYPE: order.IS_LINK_PACKAGE ? "LINKPAKETE" : "CONTENTLINKS",
          });

          if (asanaTaskRes?.data?.gid) {
            message.success("Synced with Asana successfully!");
          } else {
            console.warn("Asana sync returned no gid", asanaTaskRes?.data);
          }
        } catch (asanaErr) {
          console.error("Asana sync failed:", asanaErr);
          // keep UX happy: non-blocking warning
          message.warning("Order finished but syncing with Asana failed.");
        }
      }

      // success finalization
      // @ts-ignore
      props?.onCancel();
      if (typeof resetForm === "function") resetForm();
      onDone({ ...order, ...values, STATUS: "FINISHED" });
    } catch (err: any) {
      // axios errors often have response.data
      console.error("Deliver/finish order failed:", err);
      const serverMessage =
        err?.response?.data?.error?.message ?? err?.response?.data?.message;
      const msg =
        serverMessage ??
        err?.message ??
        "Something went wrong while finishing the order.";
      message.error(msg);
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (
      !!formikForm?.current?.values?.EK &&
      !(
        order.IS_FORENLINK ||
        order.IS_LINK_PACKAGE ||
        order.IS_COMMUNITY_MENTIONS ||
        order.IS_BRAND_MENTIONS
      )
    ) {
      let newSP = +formikForm?.current?.values?.EK;
      let oldSP = +order.PRICE;
      let _updated = !matchNumbersSoftly(newSP, oldSP);
      setSellingPriceChanged(_updated);
    }
  }, [
    formikForm?.current?.values?.EK,
    order.IS_FORENLINK,
    order.IS_LINK_PACKAGE,
    order.IS_COMMUNITY_MENTIONS,
    order.IS_BRAND_MENTIONS,
    order.PRICE,
  ]);

  if (showPriceChangeConfirm && sellingPriceChanged) {
    return (
      <Modal
        {...props}
        open
        width={600}
        styles={{ body: { padding: "16px 30px" } }}
        okType="primary"
        cancelButtonProps={{ className: "bg-secondary border-0" }}
        okButtonProps={{
          loading: saving,
          danger: true,
          className: "bg-[#369F17!important] hover:bg-[#369F17CC!important]",
        }}
        title="Deliver Order"
        okText="Save"
        cancelText="Back"
        onOk={handleOk2}
        onCancel={() => setShowPriceChangeConfirm(false)}
      >
        <div className="text-content text-[15px] leading-24">
          Bist du sicher, dass du den Verkaufspreis wie folgt ändern möchtest?
        </div>

        <div className="my-[25px] flex items-center justify-between">
          <div className="w-[200px] h-[100px] border-2 border-[#EEF0F3] rounded-[8px] flex flex-col items-center justify-center">
            <div className="text-content font-semibold leading-24">
              Neuer Verkaufspreis
            </div>
            <div className="text-[#B42318] text-[36px] font-normal leading-[48px]">
              {formatNumber(order.PRICE, locale)}€
            </div>
          </div>

          <ChevronDoubleRightIcon className="w-[55px] text-content opacity-50" />

          <div className="w-[200px] h-[100px] border-2 border-[#EEF0F3] rounded-[8px] flex flex-col items-center justify-center">
            <div className="text-content font-semibold leading-24">
              Alter Verkaufspreis
            </div>
            <div
              className={clsx("text-[36px] font-normal leading-[48px]", {
                "text-[#B54708]":
                  +updatedValues?.PRICE - +updatedValues?.EK < 0,
                "text-[#369F17]":
                  +updatedValues?.PRICE - +updatedValues?.EK > 199,
              })}
            >
              {formatNumber(updatedValues?.PRICE, locale)}€
            </div>
          </div>
        </div>

        <div className="text-content text-[15px] leading-24">
          Bei einem{" "}
          <span className="font-semibold">
            Einkaufspreis von {formatNumber(updatedValues?.EK, locale)}€,
          </span>{" "}
          entspricht das einer{" "}
          <span
            className={clsx("font-semibold", {
              "text-[#B54708]": +updatedValues?.PRICE - +updatedValues?.EK < 0,
              "text-[#369F17]":
                +updatedValues?.PRICE - +updatedValues?.EK > 199,
            })}
          >
            Marge von{" "}
            {formatNumber(+updatedValues?.PRICE - +updatedValues?.EK, locale)}€
            (
            {formatNumber(
              ((+updatedValues?.PRICE - +updatedValues?.EK) /
                +updatedValues?.EK) *
                100,
              locale
            )}
            %).
          </span>
        </div>
      </Modal>
    );
  }

  if (
    order.IS_FORENLINK ||
    order.IS_LINK_PACKAGE ||
    order.IS_COMMUNITY_MENTIONS ||
    order.IS_BRAND_MENTIONS
  ) {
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
          className: "bg-[#369F17!important] hover:bg-[#369F17CC!important]",
        }}
        title="Deliver Order"
        okText="Deliver order!"
        onOk={handleOk1}
      >
        <Formik
          initialValues={{
            ORDER_BACKLINK: "",
            EK: order.ORDER_EK ?? "",
          }}
          validationSchema={FinishPackageOrderSchema}
          onSubmit={handleSubmit}
          innerRef={formikForm}
        >
          <Form>
            <div className="grid grid-cols-2 gap-y-[12px] gap-x-[18px]">
              <div className="col-span-2">
                <div className="mb-2 block">
                  <label
                    htmlFor="ORDER_BACKLINK"
                    className="text-[15px] leading-24 text-content"
                  >
                    Delivery*
                  </label>
                </div>
                <Field
                  as={Input}
                  type="text"
                  id="ORDER_BACKLINK"
                  name="ORDER_BACKLINK"
                  placeholder="https://www.untitledui.com/blog"
                  className="text-14 py-2.5 w-full rounded-md border-gray-300 focus:border-gray-500 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
                />
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{t(m)}</div>
                  )}
                  name="ORDER_BACKLINK"
                  component="div"
                  className="text-xs pl-2 pt-1.5 text-red-500 text-12"
                />
              </div>

              <div className="col-span-2">
                <div className="mb-2 block">
                  <label
                    htmlFor="EK"
                    className="text-[15px] leading-24 text-content"
                  >
                    Buying Price*{" "}
                    <span className="opacity-60 text-12">
                      Cumulative buying price till now
                    </span>
                  </label>
                </div>
                <Field
                  as={Input}
                  type="number"
                  id="EK"
                  name="EK"
                  placeholder="0"
                  className="text-14 py-2.5 w-full rounded-md border-gray-300 focus:border-gray-500 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
                />
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{t(m)}</div>
                  )}
                  name="EK"
                  component="div"
                  className="text-xs pl-2 pt-1.5 text-red-500 text-12"
                />
              </div>
            </div>
          </Form>
        </Formik>
      </Modal>
    );
  }
}

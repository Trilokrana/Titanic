import { IFulfillment } from "@/types/order";
import Axios from "@/utils/axios";
import { message, Select, Input } from "antd";
import clsx from "clsx";
import { ModalProps } from "flowbite-react";
import useTranslation from "next-translate/useTranslation";
import PopupModal from "../Others/PopupModal";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import FormButton from "../../Customized/FormButton";
import Show from "@/components/Others/Show";
import { useRef, useState } from "react";

const { Option } = Select;

interface CancelOrderModalProps extends ModalProps {
  order: IFulfillment;
  onDone: (order: IFulfillment, refresh: boolean) => void;
}

const validationSchema = Yup.object().shape({
  reason: Yup.string().required("Please select a reason."),
  customerMessage: Yup.string().notRequired(),
});

const reasons = [
  "The link target was not accepted by the publisher.",
  "The anchor text was not accepted by the publisher.",
  "The topic contradicts the publisher's guidelines.",
  "The publisher is absent.",
  "The publisher is not currently accepting guest posts.",
  "The publisher only offers no-follow links.",
  "The publisher only publishes advertorials.",
];

export default function CancelOrderModal({
  order,
  onDone,
  ...props
}: CancelOrderModalProps) {
  const { t } = useTranslation("global");
  const [showFinalSubmit, setShowFinalSubmit] = useState(false);

  // Formik reference to access resetForm
  const formikRef = useRef<any>(null);

  const handleModalClose = () => {
    setShowFinalSubmit(false); // Reset the final submit state
    formikRef.current?.resetForm(); // Reset the form to its initial values
    props.onClose?.(); // Call the original onClose handler
  };

  const handleSubmit = async (values: {
    reason: string;
    customerMessage: string;
  }) => {
    try {
      await Axios.post("/api/admin/order/cancel", {
        orderId: order.ID,
        detailId: order.DETAIL_ID,
        reason: order.LANGUAGE === "de" ? t(values.reason) : values.reason,
        customerMessage: values.customerMessage,
      });
      handleModalClose();
      onDone({ ...order, STATUS: "CANCELLED" }, true);
      message.success(`${t("ORDER_CANCELLED")}`);
    } catch (err) {
      console.error(err);
      message.error("An unexpected error occurred.");
    }
  };

  return (
    <PopupModal
      open={props?.show}
      onClose={handleModalClose}
      className="max-w-[460px!important]"
      noDivider
      header={
        <div className={clsx("text-18 font-semibold text-[#2B456B]")}>
          Cancel order
        </div>
      }
    >
      <div className="mt-6 text-xs text-[#2B456B]">
        <div className="font-semibold text-[18px]">
          Enter cancellation reason
        </div>
        <div className="mt-2.5 flex gap-1">
          <span className="-mt-[2px]">⚠️</span>
          <div className="">
            <span className="font-bold">Attention: </span>
            <span>
              Please write grammatically and stylistically correctly and pay
              attention to proper formatting. This message is addressed to the
              customer.
            </span>
          </div>
        </div>
      </div>

      <Formik
        innerRef={formikRef}
        initialValues={{
          reason: "",
          customerMessage: "",
        }}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({
          errors,
          touched,
          setFieldValue,
          isSubmitting,
          isValid,
          dirty,
          values,
        }) => (
          <Form className="mt-6 text-[#2B456B]">
            {/* Dropdown for reason */}
            <div className="mb-4">
              <label htmlFor="" className="text-xs">
                {t("Select reason")}
              </label>
              <Select
                className="w-full"
                placeholder={t("Select reason")}
                value={values.reason || undefined}
                onChange={(value) => setFieldValue("reason", value)}
              >
                {reasons.map((m, i) => (
                  <Option value={m}>{m}</Option>
                ))}
              </Select>
              {errors.reason && touched.reason && (
                <div className="text-red-500 text-xs mt-1">{errors.reason}</div>
              )}
            </div>

            {/* Text area for custom message */}
            <div className="mb-4">
              <label htmlFor="" className="text-xs">
                {"Write it yourself "}
                <Show IF={order.LANGUAGE === "de"}>
                  <span
                    className={
                      !showFinalSubmit ? "font-bold text-[#D63429]" : ""
                    }
                  >
                    (German customer? Please write in German)
                  </span>
                </Show>
                <Show IF={order.LANGUAGE !== "de"}>
                  <span
                    className={
                      !showFinalSubmit ? "font-bold text-[#D63429]" : ""
                    }
                  >
                    (International customer? Please write in English)
                  </span>
                </Show>
              </label>
              <Field
                as={Input.TextArea}
                name="customerMessage"
                placeholder={"Enter customer message"}
                rows={4}
              />
              {errors.customerMessage && touched.customerMessage && (
                <div className="text-red-500 text-xs mt-1">
                  {errors.customerMessage}
                </div>
              )}
            </div>

            {/* Cancel button */}
            {!showFinalSubmit && (
              <FormButton
                type="button"
                onClick={() => {
                  if (isValid && dirty)
                    setShowFinalSubmit(true); // Only show final button if valid
                  else message.error("Please complete the required fields.");
                }}
                className="h-[45px] text-16 w-full font-semibold rounded-lg flex justify-center items-center bg-[#6B727F] text-white"
              >
                {"Cancel"}
              </FormButton>
            )}

            {/* Final submit button */}
            {showFinalSubmit && (
              <>
                {/* Text above the final button */}
                <div className="mt-4 text-xs space-y-4">
                  <div>
                    <span className="font-bold">
                      {"Are you sure you want to cancel this order?"}{" "}
                    </span>{" "}
                    <span>
                      {
                        "The customer will be notified of the cancellation. The amount of the order will be credited to your balance in the app."
                      }
                    </span>
                  </div>
                  <div>
                    <span>⚠️</span>
                    <span>
                      {t("Is the customer message grammatically correct?")}
                    </span>{" "}
                    <span className="text-[#D63429] font-semibold">
                      {t("The customer sees this message.")}
                    </span>
                  </div>
                </div>

                <FormButton
                  type="submit"
                  loading={isSubmitting} // Display loading state during submission
                  disabled={isSubmitting} // Disable button during submission
                  className={clsx(
                    "h-[45px] mt-4 text-16 w-full font-semibold rounded-lg flex justify-center items-center",
                    isSubmitting
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-[#D63429] text-white"
                  )}
                >
                  {isSubmitting ? t("Cancelling...") : t("Yes, cancel order")}
                </FormButton>
              </>
            )}
          </Form>
        )}
      </Formik>
    </PopupModal>
  );
}

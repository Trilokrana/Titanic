import { FinishOrderSchema } from "@/schema/order";
import Axios from "@/utils/axios";
import { message } from "antd";
import clsx from "clsx";
import { ModalProps } from "flowbite-react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import useTranslation from "next-translate/useTranslation";
import FormButton from "../../Customized/FormButton";
import PopupModal from "../Others/PopupModal";
import { IDisavowOrder } from "@/types/disavow";

interface FinishOrderModalProps extends ModalProps {
  order: IDisavowOrder;
  onDone: (order: IDisavowOrder) => void;
}
export default function FinishOrderModal({
  order,
  onDone,
  ...props
}: FinishOrderModalProps) {
  const { t } = useTranslation("global");

  const handleSubmit = async (values: any, { resetForm }: any) => {
    let { error } = await (
      await Axios.post("/api/admin/disavow/deliver", {
        ...values,
        ID: order.ID,
        CUSTOMER_ID: order.CUSTOMER_ID,
      })
    ).data;

    if (!!error) {
      console.log(error);
      return message.error(error.message);
    }

    message.success("Order Finished successfully!");

    // @ts-ignore
    props?.onClose();
    resetForm();
    onDone({ ...order, ...values, STATUS: "FINISHED" });
  };

  return (
    <PopupModal
      open={props?.show}
      onClose={props.onClose}
      className="max-w-[400px!important]"
      noDivider
      header={
        <div className={clsx("text-18 font-semibold ")}>Finish Order</div>
      }
    >
      <div className="mt-5 text-14 text-gray-600">
        Are you sure you want to finish this order? Customer gets notified after
        finishing this order.
      </div>

      <Formik
        initialValues={{
          ORDER_BACKLINK: "",
        }}
        validationSchema={FinishOrderSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form>
            <div className="mt-6">
              <div className="mb-2 block">
                <label htmlFor="ORDER_BACKLINK" className="text-16">
                  Order Backlink
                </label>
              </div>
              <Field
                type="text"
                id="ORDER_BACKLINK"
                name="ORDER_BACKLINK"
                placeholder="https://www.untitledui.com/blog"
                className="py-2.5 w-full rounded-md border-gray-300 focus:border-gray-500 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
              />
              <ErrorMessage
                render={(m) => (
                  <div className="text-14 p-1 text-red-500">{t(m)}</div>
                )}
                name="ORDER_BACKLINK"
                component="div"
                className="text-14 p-1 text-red-500"
              />
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={props.onClose}
                className="h-[45px] text-16 w-full font-semibold rounded-lg flex justify-center items-center bg-white text-gray-700 border border-[#D0D5DD] shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
              >
                Close
              </button>
              <FormButton
                type="submit"
                className="h-[45px] text-16 w-full font-semibold rounded-lg flex justify-center items-center bg-[#4BC34B] text-white "
                loading={isSubmitting}
              >
                Finish order!
              </FormButton>
            </div>
          </Form>
        )}
      </Formik>
    </PopupModal>
  );
}

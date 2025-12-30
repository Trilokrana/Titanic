import { OrdersColorfulIcon, XIcon } from "@/components/Icons";
import { BulkActionOrderSchema } from "@/schema/order";
import { IFulfillment } from "@/types/order";
import Axios from "@/utils/axios";
import { Input, message } from "antd";
import { cn } from "@/utils/cn";
import { ModalProps } from "antd";;
import { ErrorMessage, Field, FieldArray, Form, Formik } from "formik";
import FormButton from "../../Customized/FormButton";
import DrawerModal from "../Others/DrawerModal";

interface BulkActionModalProps extends ModalProps {
  selectedOrders: IFulfillment[];
  onDone: () => void;
}

export default function BulkActionModal({
  selectedOrders,
  onDone,
  ...props
}: BulkActionModalProps) {
  const deliverOrder = async (order: IFulfillment) => {
    let { error } = await (
      await Axios.post("/api/admin/order/finish", {
        ...order,
        ORDER_ID: order.ID,
        DETAIL_ID: order.DETAIL_ID,
      })
    ).data;

    if (!!error) {
      return message.info("Order update went wrong!");
    }

    if (!order.IS_FORENLINK) {
      let asanaTaskRes = await Axios.post("/api/asana/update-task", {
        FULFILLMENT_ID: order.DETAIL_ID,
        STATUS: "FINISHED",
        ORDER_BACKLINK: order?.ORDER_BACKLINK,
        TYPE: order.IS_LINK_PACKAGE ? "LINKPAKETE" : "CONTENTLINKS",
      });

      if (!asanaTaskRes.data?.gid) {
        message.info("Asana sync went wrong!");
      }
    }
  };

  const handleSubmit = async (
    values: { ORDERS: IFulfillment[] },
    { resetForm }: any
  ) => {
    let orders = values.ORDERS.filter((i) => i.STATUS !== "FINISHED");

    for (let i = 0; i < orders.length; i++) {
      const order = orders[i];
      message.open({
        key: "loading-action",
        type: "loading",
        content: `Executing ${i + 1} out of ${orders.length} actions`,
        duration: 0,
      });
      await deliverOrder({
        ...order,
        ORDER_BACKLINK: order?.ORDER_BACKLINK?.trim(),
      });
    }

    resetForm();
    onDone();
    message.destroy("loading-action");
    message.success("Bulk action successful!");
  };

  return (
    <DrawerModal open={props.open} onClose={props.onCancel as any}>
      <article className="py-8 px-10 bg-white rounded-md relative w-full max-w-[695px] pb-10 flex flex-col overflow-y-auto h-full">
        <header className="flex items-center">
          <OrdersColorfulIcon className="h-[40px] w-[40px]" />

          <div className="flex-1 ml-5 font-semibold text-content">
            <div className="text-20 leading-[30px]">Bulk Action</div>
          </div>

          <button
            onClick={props.onCancel}
            className="h-[32px] w-[32px] rounded-md flex justify-center items-center text-content text-16 font-medium bg-secondary hover:opacity-70"
          >
            <XIcon className="h-[16px] w-[16px] text-primary" />
          </button>
        </header>

        <hr className="mb-6 h-[1px] mt-6 border-outline-2" />

        {props.open && (
          <Formik
            initialValues={{
              ORDERS: selectedOrders,
            }}
            validationSchema={BulkActionOrderSchema}
            onSubmit={handleSubmit}
          >
            {({ values, isSubmitting }) => (
              <Form>
                <div className="h-[calc(100vh-280px)] overflow-y-auto overflow-x-hidden">
                  <FieldArray
                    name="ORDERS"
                    render={({ move, swap, push, insert, unshift, pop }) => (
                      <div className="flex flex-col w-full gap-3">
                        {values.ORDERS.map((order, index) => (
                          <div className="">
                            <div className="h-[44px] w-[80px] min-w-[80px] flex items-center whitespace-nowrap text-14 font-medium text-[#475467]">
                              {index + 1}. {order.ID}{" "}
                              <span className="text-gray-400 ml-2">
                                ({order.TARGET_LINK})
                              </span>
                            </div>

                            <div className="w-full relative">
                              <Field
                                as={Input}
                                type="text"
                                id="TARGET_LINK"
                                placeholder="Backlink"
                                className="h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
                                name={`ORDERS.${index}.ORDER_BACKLINK`}
                              />

                              <ErrorMessage
                                name={`ORDERS.${index}.ORDER_BACKLINK`}
                                component="div"
                                className="text-14 p-1 text-red-500"
                              />
                            </div>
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
                    onClick={props.onCancel}
                    className="text-[15px] w-full min-h-[40px] h-[40px] flex-1 bg-secondary text-[#667085] font-normal rounded-md hover:opacity-70"
                  >
                    Cancel
                  </button>

                  <FormButton
                    type="submit"
                    className="text-[15px] w-full min-h-[40px] h-[40px] flex-1 bg-[#4BC34B] font-semibold rounded-md text-white hover:opacity-70"
                    loading={isSubmitting}
                    disabled={!selectedOrders?.length}
                  >
                    Bulk Deliver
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

import { OrdersColorfulIcon, XIcon } from "@/components/Icons";
import { AdminReviewSchema } from "@/schema/admin";
import { IProduct } from "@/types/product";
import Axios from "@/utils/axios";
import { message } from "antd";
import { ModalProps } from "flowbite-react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import useTranslation from "next-translate/useTranslation";
import { useState } from "react";
import FormButton from "../../Customized/FormButton";
import Ratings from "../../Customized/Ratings";
import DrawerModal from "../Others/DrawerModal";

interface AddReviewModalProps extends ModalProps {
  product: IProduct;
  onFeedbackComplete: (updatedOrder: IProduct) => void;
}

export default function AddReviewModal({
  product,
  onFeedbackComplete,
  ...props
}: AddReviewModalProps) {
  const { t } = useTranslation("global");
  const [rating, setRating] = useState(0);

  const handleSubmit = async ({ DATE, ...values }: any, { resetForm }: any) => {
    const dataToSend = {
      ...values,
      PRODUCT: product.DOMAIN,
      CREATED_AT: new Date(DATE),
    };

    let { data, error } = await (
      await Axios.post("/api/admin/add-review", dataToSend)
    ).data;

    if (!!error) {
      console.log(error);
      return message.error(error.message);
    }

    // @ts-ignore
    props?.onClose();
    resetForm();
    onFeedbackComplete(data);
    message.success(`${t("FEEDBACK_SENT")}`);
  };

  return (
    <DrawerModal open={props.show} onClose={props.onClose}>
      <article className="py-8 px-10 bg-white rounded-md relative w-full max-w-[695px] pb-10 flex flex-col overflow-y-auto h-full">
        <header className="flex items-center">
          <OrdersColorfulIcon className="h-[40px] w-[40px]" />

          <div className="flex-1 ml-5 font-medium text-content">
            <div className="text-20 leading-[30px]">
              Settings: <span className="font-semibold">{product.DOMAIN}</span>
            </div>
          </div>

          <button
            onClick={props.onClose}
            className="h-[32px] w-[32px] rounded-md flex justify-center items-center text-content text-16 font-medium bg-secondary hover:opacity-70"
          >
            <XIcon className="h-[16px] w-[16px] text-primary" />
          </button>
        </header>

        <hr className="h-[1px] mt-6 border-secondary" />

        <Formik
          initialValues={{
            REVIEW: "",
            RATING: "",
            NAME: "",
            DATE: "",
          }}
          validationSchema={AdminReviewSchema}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting, values, setFieldValue }) => (
            <Form>
              <div>
                <div className="mt-[25px]">
                  <div className="mb-1.5 block">
                    <label
                      htmlFor="RATING"
                      className="text-[15px] leading-20 text-gray-700"
                    >
                      Rating
                    </label>
                  </div>

                  <div className="mt-5">
                    <Ratings
                      editMode
                      rating={rating}
                      onChange={(newRating) => {
                        setRating(newRating);
                        setFieldValue("RATING", newRating);
                      }}
                    />
                  </div>

                  <Field type="hidden" name="RATING" value={rating} />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{t(m)}</div>
                    )}
                    name="RATING"
                    component="div"
                    className="text-xs p-1 mt-2 text-red-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div className="mt-[25px]">
                  <div className="mb-1.5 block">
                    <label
                      htmlFor="NAME"
                      className="text-[15px] leading-20 text-gray-700"
                    >
                      Name
                    </label>
                  </div>
                  <Field
                    rows={3}
                    id="NAME"
                    name="NAME"
                    placeholder="Write something..."
                    className="min-h-[44px] px-[14px] w-full rounded-lg border border-1 border-secondary text-[15px] text-gray-500 focus:border-gray-500 shadow-[0_1px_1px_0px_rgba(16,24,40,0.1)]"
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{t(m)}</div>
                    )}
                    name="NAME"
                    component="div"
                    className="text-14 p-1 text-red-500"
                  />
                </div>
                <div className="mt-[25px]">
                  <div className="mb-1.5 block">
                    <label
                      htmlFor="DATE"
                      className="text-[15px] leading-20 text-gray-700"
                    >
                      Date
                    </label>
                  </div>
                  <Field
                    rows={3}
                    id="DATE"
                    name="DATE"
                    type="date"
                    placeholder="Write something..."
                    className="min-h-[44px] px-[14px] w-full rounded-lg border border-1 border-secondary text-[15px] text-gray-500 focus:border-gray-500 shadow-[0_1px_1px_0px_rgba(16,24,40,0.1)]"
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{t(m)}</div>
                    )}
                    name="DATE"
                    component="div"
                    className="text-14 p-1 text-red-500"
                  />
                </div>
              </div>

              <div className="mt-[25px]">
                <div className="mb-1.5 block">
                  <label
                    htmlFor="REVIEW"
                    className="text-[15px] leading-20 text-gray-700"
                  >
                    Review
                  </label>
                </div>
                <Field
                  as="textarea"
                  rows={3}
                  id="REVIEW"
                  name="REVIEW"
                  placeholder="Write something..."
                  className="min-h-[44px] px-[14px] w-full rounded-lg border border-1 border-secondary text-[15px] text-gray-500 focus:border-gray-500 shadow-[0_1px_1px_0px_rgba(16,24,40,0.1)]"
                />
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{t(m)}</div>
                  )}
                  name="REVIEW"
                  component="div"
                  className="text-14 p-1 text-red-500"
                />
              </div>

              <hr className="h-[1px] my-6 border-secondary" />

              <div className="w-full grid grid-cols-2 gap-3">
                <button
                  disabled={isSubmitting}
                  onClick={props.onClose}
                  className="text-[15px] w-full min-h-[40px] h-[40px] flex-1 bg-secondary text-[#667085] font-normal rounded-md hover:opacity-70"
                >
                  Cancel
                </button>

                <FormButton
                  type="submit"
                  className="text-[15px] w-full min-h-[40px] h-[40px] flex-1 bg-[#4BC34B] font-semibold rounded-md text-white hover:opacity-70"
                  loading={isSubmitting}
                >
                  Publish Review
                </FormButton>
              </div>
            </Form>
          )}
        </Formik>
      </article>
    </DrawerModal>
  );
}

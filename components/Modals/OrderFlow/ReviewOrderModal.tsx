import { OrdersColorfulIcon, XIcon } from "@/components/Icons"
import { OrderFeedbackSchema } from "@/schema/order"
import { IOrder } from "@/types/order"
import Axios from "@/utils/axios"
import { message } from "antd"
import { ModalProps } from "flowbite-react"
import { ErrorMessage, Field, Form, Formik } from "formik"
import useTranslation from "next-translate/useTranslation"
import { useState } from "react"
import FormButton from "../../Customized/FormButton"
import Ratings from "../../Customized/Ratings"
import DrawerModal from "../Others/DrawerModal"

interface ReviewOrderModalProps extends ModalProps {
  order: IOrder
  onFeedbackComplete: (updatedOrder: IOrder) => void
}

export default function ReviewOrderModal({
  order,
  onFeedbackComplete,
  ...props
}: ReviewOrderModalProps) {
  const t = useTranslations("")
  const [rating, setRating] = useState(0)

  const handleSubmit = async ({ ...values }: any, { resetForm }: any) => {
    const dataToSend = {
      ...values,
      PRODUCT: order.PRODUCT,
      ORDER_ID: order.ID
    }

    let { data, error } = await (await Axios.post("/api/order/give-feedback", dataToSend)).data

    if (!!error) {
      console.log(error)
      return message.error(error.message)
    }

    // @ts-ignore
    props?.onClose()
    resetForm()
    onFeedbackComplete({ ...order, FEEDBACK: data })
    message.success(`${t("FEEDBACK_SENT")}`)
  }

  return (
    <DrawerModal open={props.show} onClose={props.onClose}>
      <article className="relative flex h-full w-full max-w-[695px] flex-col overflow-y-auto rounded-md bg-white px-10 py-8 pb-10">
        <header className="flex items-center">
          <OrdersColorfulIcon className="h-[40px] w-[40px]" />

          <div className="text-content ml-5 flex-1 font-semibold">
            <div className="text-20 leading-[30px]">{t("Give Feedback")}</div>
          </div>

          <button
            onClick={props.onClose}
            className="text-content text-16 bg-secondary flex h-[32px] w-[32px] items-center justify-center rounded-md font-medium hover:opacity-70">
            <XIcon className="text-primary h-[16px] w-[16px]" />
          </button>
        </header>

        <hr className="border-secondary mt-6 h-[1px]" />

        <Formik
          initialValues={{
            REVIEW: "",
            RATING: ""
          }}
          validationSchema={OrderFeedbackSchema}
          onSubmit={handleSubmit}>
          {({ isSubmitting, values, setFieldValue }) => (
            <Form>
              <div>
                <div className="mt-[25px]">
                  <div className="mb-1.5 block">
                    <label
                      htmlFor="ARTICLE_HEADLINE"
                      className="text-[15px] leading-20 text-gray-700">
                      {t("Rating")}
                    </label>
                  </div>

                  <div className="mt-5">
                    <Ratings
                      editMode
                      rating={rating}
                      onChange={(newRating) => {
                        setRating(newRating)
                        setFieldValue("RATING", newRating)
                      }}
                    />
                  </div>

                  <Field type="hidden" name="RATING" value={rating} />
                  <ErrorMessage
                    render={(m) => <div className="text-14 p-1 text-red-500">{t(m)}</div>}
                    name="RATING"
                    component="div"
                    className="mt-2 p-1 text-xs text-red-500"
                  />
                </div>
              </div>

              <div className="mt-[25px]">
                <div className="mb-1.5 block">
                  <label htmlFor="REVIEW" className="text-[15px] leading-20 text-gray-700">
                    {t("Description")}
                  </label>
                </div>
                <Field
                  as="textarea"
                  rows={3}
                  id="REVIEW"
                  name="REVIEW"
                  placeholder={t("Describe your impressions")}
                  className="border-secondary min-h-[44px] w-full rounded-lg border border-1 px-[14px] text-[15px] text-gray-500 shadow-[0_1px_1px_0px_rgba(16,24,40,0.1)] focus:border-gray-500"
                />
                <ErrorMessage
                  render={(m) => <div className="text-14 p-1 text-red-500">{t(m)}</div>}
                  name="REVIEW"
                  component="div"
                  className="text-14 p-1 text-red-500"
                />
              </div>

              <hr className="border-secondary my-6 h-[1px]" />

              <div className="grid w-full grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={props.onClose}
                  className="bg-secondary h-[40px] min-h-[40px] w-full flex-1 rounded-md text-[15px] font-normal text-[#667085] hover:opacity-70">
                  {t("Cancel")}
                </button>

                <FormButton
                  type="submit"
                  className="h-[40px] min-h-[40px] w-full flex-1 rounded-md bg-[#4BC34B] text-[15px] font-semibold text-white hover:opacity-70"
                  loading={isSubmitting}>
                  {t("Submit Feedback!")}
                </FormButton>
              </div>
            </Form>
          )}
        </Formik>
      </article>
    </DrawerModal>
  )
}

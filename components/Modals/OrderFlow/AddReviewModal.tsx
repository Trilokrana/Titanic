import { OrdersColorfulIcon, XIcon } from "@/components/Icons"
import { AdminReviewSchema } from "@/schema/admin"
import { IProduct } from "@/types/product"
import Axios from "@/utils/axios"
import { message } from "antd"
import { ModalProps } from "antd";
import { ErrorMessage, Field, Form, Formik } from "formik"
import  { useTranslations } from "next-intl"
import { useState } from "react"
import FormButton from "../../Customized/FormButton"
import Ratings from "../../Customized/Ratings"
import DrawerModal from "../Others/DrawerModal"

interface AddReviewModalProps extends ModalProps {
  product: IProduct
  onFeedbackComplete: (updatedOrder: IProduct) => void
}

export default function AddReviewModal({
  product,
  onFeedbackComplete,
  ...props
}: AddReviewModalProps) {
  const t = useTranslations("Dashboard")
  const [rating, setRating] = useState(0)

  const handleSubmit = async ({ DATE, ...values }: any, { resetForm }: any) => {
    const dataToSend = {
      ...values,
      PRODUCT: product.DOMAIN,
      CREATED_AT: new Date(DATE)
    }

    let { data, error } = await (await Axios.post("/api/admin/add-review", dataToSend)).data

    if (!!error) {
      console.log(error)
      return message.error(error.message)
    }

    // @ts-ignore
    props?.onCancel?.(null)
    resetForm()
    onFeedbackComplete(data)
    message.success(`${t("FEEDBACK_SENT")}`)
  }

  return (
    <DrawerModal open={props.open} onClose={props.onCancel as any}>
      <article className="relative flex h-full w-full max-w-[695px] flex-col overflow-y-auto rounded-md bg-white px-10 py-8 pb-10">
        <header className="flex items-center">
          <OrdersColorfulIcon className="h-[40px] w-[40px]" />

          <div className="text-content ml-5 flex-1 font-medium">
            <div className="text-20 leading-[30px]">
              Settings: <span className="font-semibold">{product.DOMAIN}</span>
            </div>
          </div>

          <button
            onClick={props.onCancel}
            className="text-content text-16 bg-secondary flex h-[32px] w-[32px] items-center justify-center rounded-md font-medium hover:opacity-70">
            <XIcon className="text-primary h-[16px] w-[16px]" />
          </button>
        </header>

        <hr className="border-secondary mt-6 h-[1px]" />

        <Formik
          initialValues={{
            REVIEW: "",
            RATING: "",
            NAME: "",
            DATE: ""
          }}
          validationSchema={AdminReviewSchema}
          onSubmit={handleSubmit}>
          {({ isSubmitting, values, setFieldValue }) => (
            <Form>
              <div>
                <div className="mt-[25px]">
                  <div className="mb-1.5 block">
                    <label htmlFor="RATING" className="text-[15px] leading-20 text-gray-700">
                      Rating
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

              <div className="grid grid-cols-2 gap-5">
                <div className="mt-[25px]">
                  <div className="mb-1.5 block">
                    <label htmlFor="NAME" className="text-[15px] leading-20 text-gray-700">
                      Name
                    </label>
                  </div>
                  <Field
                    rows={3}
                    id="NAME"
                    name="NAME"
                    placeholder="Write something..."
                    className="border-secondary min-h-[44px] w-full rounded-lg border border-1 px-[14px] text-[15px] text-gray-500 shadow-[0_1px_1px_0px_rgba(16,24,40,0.1)] focus:border-gray-500"
                  />
                  <ErrorMessage
                    render={(m) => <div className="text-14 p-1 text-red-500">{t(m)}</div>}
                    name="NAME"
                    component="div"
                    className="text-14 p-1 text-red-500"
                  />
                </div>
                <div className="mt-[25px]">
                  <div className="mb-1.5 block">
                    <label htmlFor="DATE" className="text-[15px] leading-20 text-gray-700">
                      Date
                    </label>
                  </div>
                  <Field
                    rows={3}
                    id="DATE"
                    name="DATE"
                    type="date"
                    placeholder="Write something..."
                    className="border-secondary min-h-[44px] w-full rounded-lg border border-1 px-[14px] text-[15px] text-gray-500 shadow-[0_1px_1px_0px_rgba(16,24,40,0.1)] focus:border-gray-500"
                  />
                  <ErrorMessage
                    render={(m) => <div className="text-14 p-1 text-red-500">{t(m)}</div>}
                    name="DATE"
                    component="div"
                    className="text-14 p-1 text-red-500"
                  />
                </div>
              </div>

              <div className="mt-[25px]">
                <div className="mb-1.5 block">
                  <label htmlFor="REVIEW" className="text-[15px] leading-20 text-gray-700">
                    Review
                  </label>
                </div>
                <Field
                  as="textarea"
                  rows={3}
                  id="REVIEW"
                  name="REVIEW"
                  placeholder="Write something..."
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
                  disabled={isSubmitting}
                  onClick={props.onCancel as any}
                  className="bg-secondary h-[40px] min-h-[40px] w-full flex-1 rounded-md text-[15px] font-normal text-[#667085]! hover:opacity-70">
                  Cancel
                </button>

                <FormButton
                  type="submit"
                  className="h-[40px] min-h-[40px] w-full flex-1 rounded-md bg-[#4BC34B] text-[15px] font-semibold text-white! hover:opacity-70"
                  loading={isSubmitting}>
                  Publish Review
                </FormButton>
              </div>
            </Form>
          )}
        </Formik>
      </article>
    </DrawerModal>
  )
}

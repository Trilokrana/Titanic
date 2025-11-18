import { DeliverDisavowOrderSchema } from "@/schema/order";
import Axios from "@/utils/axios";
import supabase from "@/utils/supabase";
import { message, ModalProps, Upload, UploadFile, UploadProps } from "antd";
import clsx from "clsx";
import { ErrorMessage, Form, Formik } from "formik";
import useTranslation from "next-translate/useTranslation";
import { useState } from "react";
import styled from "styled-components";
import FormButton from "../../Customized/FormButton";
import PopupModal from "../Others/PopupModal";
import { IPressReleaseOrder } from "@/types/press-release";
const { Dragger } = Upload;

const CustomDragger = styled(Dragger)`
  & .ant-upload {
    border: none !important;
    background: none !important;
  }
`;

interface DeliverPressReleaseModalProps extends ModalProps {
  order: IPressReleaseOrder;
  onDone: (order: IPressReleaseOrder) => void;
}
export default function DeliverPressReleaseModal({
  order,
  onDone,
  ...props
}: DeliverPressReleaseModalProps) {
  const { t } = useTranslation("global");
  const [files, setFiles] = useState<UploadFile[]>([] as UploadFile[]);

  const UploadInputProps = (callback: (v: any) => void) => {
    let props: UploadProps = {
      name: "FILES",
      multiple: true,
      accept: ".pdf",
      // @ts-ignore
      customRequest: ({ onSuccess }) => onSuccess("ok"),
      onChange(info) {
        const { status } = info.file;
        if (status === "done") {
          // @ts-ignore
          setFiles(info.fileList);
          callback(info.fileList);
        }
      },
      onDrop(e) {
        // @ts-ignore
        setFiles(e.dataTransfer.files);
        callback(e.dataTransfer.files);
      },
      onRemove(e) {
        setFiles((curr) => {
          curr = curr.filter((i) => i.uid !== e.uid);
          callback(curr.length ? curr : null);
          return [...curr];
        });
      },
    };
    return props;
  };

  const handleUploadFiles = async () => {
    let publicUrls: string[] = [];

    if (files.length) {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]?.originFileObj;

        if (!!file) {
          let extenstion = file.name.split(".").reverse()[0];

          const { data, error } = await supabase.storage
            .from("orders")
            // @ts-ignore
            .upload(`press-release/delivery/${order.ID}.${extenstion}`, file, {
              cacheControl: "3600",
              upsert: true,
            });

          if (!!error) {
            console.log(error);
            message.error(`${t("UPLOAD_FAILED")}`);
            break;
          }

          let publicUrl = supabase.storage
            .from("orders")
            .getPublicUrl(data.path);

          publicUrls.push(publicUrl.data.publicUrl);
        }
      }

      message.success(`${t("FILES_UPLOADED")}`);
    }

    return publicUrls;
  };

  const handleSubmit = async (values: any, { resetForm }: any) => {
    let FILES = await handleUploadFiles();

    let { error } = await (
      await Axios.post("/api/admin/press-release/deliver", {
        REPORT_LINK: FILES?.length ? FILES[0] : null,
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
    props?.onCancel();
    resetForm();
    onDone({
      ...order,
      REPORT_LINK: FILES?.length ? FILES[0] : "",
      STATUS: "FINISHED",
    });
  };

  return (
    <PopupModal
      open={props?.open}
      onCancel={props.onCancel}
      className="max-w-[600px!important]"
      noDivider
      header={
        <div className={clsx("text-18 font-semibold ")}>Deliver Order</div>
      }
    >
      <div className="mt-5 text-14 text-gray-600">
        Are you sure you want to finish this order? Customer gets notified after
        finishing this order.
      </div>

      <Formik
        initialValues={{
          FILES: [],
        }}
        validationSchema={DeliverDisavowOrderSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, setFieldValue }) => (
          <Form>
            <div className="mt-6">
              <div className="mb-2 block">
                <label htmlFor="FILES" className="text-16">
                  Report File
                </label>
              </div>
              <CustomDragger
                {...UploadInputProps((v) => setFieldValue("FILES", v))}
                name="FILES"
                multiple={false}
                className="mt-5 py-[16px] px-[24px] min-h-[125px] flex flex-col justify-center items-center border border-gray-200 rounded-lg"
              >
                <>
                  <div className="text-14 text-content">
                    <span className="text-primary font-medium">
                      {t("Select document")}
                    </span>{" "}
                    {t("or drop here")}
                  </div>
                  <div className="text-14 text-content">.PDF Only</div>
                </>
              </CustomDragger>
              <ErrorMessage
                render={(m) => (
                  <div className="text-14 p-1 text-red-500">{t(m)}</div>
                )}
                name="FILES"
                component="div"
                className="text-14 p-1 text-red-500"
              />
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={props.onCancel}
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

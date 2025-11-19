import { OrdersColorfulIcon, XIcon } from "@/components/Icons";
import Axios from "@/utils/axios";
import supabase from "@/utils/supabase";
import { cn } from "@/utils/cn";
import { Checkbox, ModalProps } from "flowbite-react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import useTranslation from "next-translate/useTranslation";
import { useEffect, useState } from "react";
import styled from "styled-components";
import FormButton from "../../Customized/FormButton";

import { CustomizeDisavowOrderSchema } from "@/schema/order";
import { IDisavowOrder } from "@/types/disavow";
import { Upload, UploadFile, UploadProps, message } from "antd";
import DrawerModal from "../Others/DrawerModal";
const { Dragger } = Upload;

const CustomDragger = styled(Dragger)`
  & .ant-upload {
    border: none !important;
    background: none !important;
  }
`;

interface CustomizeDisavowOrderModalProps extends ModalProps {
  order: IDisavowOrder;
  onCustomizeComplete: (updatedOrder: IDisavowOrder) => void;
}

export default function CustomizeDisavowOrderModal({
  order,
  onCustomizeComplete,
  ...props
}: CustomizeDisavowOrderModalProps) {
  const { t, lang } = useTranslation("global");
  const [uploadTextContent, setUploadTextContent] = useState(false);
  const [files, setFiles] = useState<UploadFile[]>([] as UploadFile[]);

  const UploadInputProps = (callback: (v: any) => void) => {
    let props: UploadProps = {
      name: "FILES",
      multiple: false,
      accept: ".csv,.xlsx",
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
            .upload(
              `disavow/referring-domains/${order.ID}-${i + 1}.${extenstion}`,
              file,
              {
                cacheControl: "3600",
                upsert: true,
              }
            );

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

  const handleSubmit = async (
    { A_DDITIONAL_INFORMATION, UPLOAD_FILE, DOMAIN, ...values }: any,
    { resetForm }: any
  ) => {
    let FILES = await handleUploadFiles();

    let dataToSend = {
      lang,
      ORDER_ID: order.ID,
      ...values,
      DOMAIN: DOMAIN?.trim(),
      STATUS: "CUSTOMIZED",
      RD_LINK: FILES?.length ? FILES[0] : null,
    };

    if (A_DDITIONAL_INFORMATION?.length) {
      dataToSend.ADDITIONAL_INFORMATION = A_DDITIONAL_INFORMATION;
    }

    let respOrder = await Axios.post(
      "/api/v2/disavow/customize",
      dataToSend
    ).then((res) => res.data);

    if (!!!respOrder?.ID) {
      return message.error(t("SOMETHING_WRONG"));
    } else {
      resetForm();
      onCustomizeComplete(respOrder);
      message.success(`${t("ORDER_CUSTOMIZED")}`);
      setUploadTextContent(false);
    }
  };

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

        <hr className="h-[1px] mt-6 border-outline-2" />

        <Formik
          initialValues={{
            DOMAIN: "",
            A_DDITIONAL_INFORMATION: "",
            UPLOAD_FILE: false,
            FILES: null,
          }}
          validationSchema={CustomizeDisavowOrderSchema}
          onSubmit={handleSubmit}
        >
          {({ values, isSubmitting, setFieldValue }) => (
            <Form>
              <div>
                <div className="text-14 leading-20 mt-5 text-gray-700 font-medium">
                  {t("GSC Refferring Domains")}*
                </div>

                <div className="mt-3 grid grid-cols-2 gap-5">
                  <div
                    onClick={() => {
                      setUploadTextContent(false);
                      setFieldValue("UPLOAD_FILE", false);
                    }}
                    className={cn(
                      "h-[44px] cursor-pointer flex justify-between items-center border border-gray-200 rounded-md text-[13px] px-[16px] text-[#667085] transition-all",
                      {
                        "opacity-60": uploadTextContent,
                      }
                    )}
                  >
                    <span>Let us fetch it</span>
                    <Checkbox
                      checked={!uploadTextContent}
                      className="bg-white"
                      theme={{
                        root: {
                          base: "h-[14px] w-[14px] rounded border border-gray-300 bg-gray-100 focus:ring-0 focus:ring-offset-0 text-primary",
                        },
                      }}
                    />
                  </div>
                  <div
                    onClick={() => {
                      setUploadTextContent(true);
                      setFieldValue("UPLOAD_FILE", true);
                    }}
                    className={cn(
                      "h-[44px] cursor-pointer flex justify-between items-center border border-gray-200 rounded-md text-[13px] px-[16px] text-[#667085] transition-all",
                      {
                        "opacity-60": !uploadTextContent,
                      }
                    )}
                  >
                    <span>{t("Upload your own file")}</span>
                    <Checkbox
                      name="UPLOAD_FILE"
                      checked={uploadTextContent}
                      onChange={(e) =>
                        setFieldValue("UPLOAD_FILE", e.target.checked)
                      }
                      className="bg-white"
                      theme={{
                        root: {
                          base: "h-[14px] w-[14px] rounded border border-gray-300 bg-gray-100 focus:ring-0 focus:ring-offset-0 text-primary",
                        },
                      }}
                    />
                  </div>
                </div>

                {uploadTextContent && (
                  <>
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
                        <div className="text-14 text-content">CSV or XLSX</div>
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
                  </>
                )}
                {/* <div className="mt-5 flex flex-col gap-[14px] p-[14px] border border-gray-200 rounded-lg">
                    <label className="text-14 leading-20 text-gray-700">
                      {t("Select Property")}*
                    </label>
                    <Radio.Group
                      disabled={fetchingRd}
                      onChange={(e) => setSelectedProperty(e.target.value)}
                      value={selectedProperty}
                    >
                      <Space direction="vertical">
                        {properties?.map((p, i) => (
                          <Radio value={p.siteUrl} key={i}>
                            {p?.siteUrl?.split(":")?.[1] ?? p?.siteUrl ?? ""}
                          </Radio>
                        ))}
                      </Space>
                    </Radio.Group>
                    <Button
                      type="primary"
                      className="w-fit bg-[#7575E5]"
                      loading={fetchingRd}
                      disabled={!selectedProperty?.length}
                      onClick={() => setFetchingRd(true)}
                    >
                      Fetch Referring Domains
                    </Button>
                  </div>

                  <>
                    <div className="mt-5">
                      <Button
                        icon={<GoogleIcon />}
                        block
                        className="h-[50px]"
                        onClick={() => login()}
                      >
                        Connect Google Search Console
                      </Button>
                    </div>
                  </> */}
              </div>

              <div className="mt-5">
                <div className="mb-1.5 block">
                  <label
                    htmlFor="DOMAIN"
                    className="text-14 leading-20 text-gray-700 font-medium"
                  >
                    {t("Domain")}*
                  </label>
                </div>
                <Field
                  type="text"
                  id="DOMAIN"
                  name="DOMAIN"
                  placeholder={t(
                    "For which domain should the Disavow file be created?"
                  )}
                  className="h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
                />
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{t(m)}</div>
                  )}
                  name="DOMAIN"
                  component="div"
                  className="text-14 p-1 text-red-500"
                />
              </div>

              <div className="mt-5">
                <div className="mb-1.5 block">
                  <label
                    htmlFor="A_DDITIONAL_INFORMATION"
                    className="text-14 leading-20 text-gray-700 font-medium"
                  >
                    {t("Comments")}
                  </label>
                </div>
                <Field
                  as="textarea"
                  rows={3}
                  id="A_DDITIONAL_INFORMATION"
                  name="A_DDITIONAL_INFORMATION"
                  placeholder={t("Do you have any wishes or comments to add?")}
                  className="min-h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
                />
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{t(m)}</div>
                  )}
                  name="A_DDITIONAL_INFORMATION"
                  component="div"
                  className="text-14 p-1 text-red-500"
                />
              </div>

              <div className="mt-5 w-full grid grid-cols-2 gap-3">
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
                >
                  {t("Send now!")}
                </FormButton>
              </div>
            </Form>
          )}
        </Formik>
      </article>
    </DrawerModal>
  );
}

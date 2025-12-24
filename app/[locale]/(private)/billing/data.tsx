"use client";
import { useFormik } from "formik";
import * as Yup from "yup";
import Button from "@/components/Customized/Button";
import Input from "@/components/Customized/Input";
import { CheckIcon4 } from "@/components/Icons";
import BasicMeta from "@/components/Others/BasicMeta";
import InvoicesView from "@/components/Others/InvoicesView";
import { useShared } from "@/context/SharedContext";
import { useTranslations } from "next-intl";
import Axios from "@/utils/axios";
import { useMessage } from "@/hooks/useMessage";

export default function Billing() {
  const  t  = useTranslations("billing");
  const { customer, setCustomer } = useShared();
  const message = useMessage();

  const formik = useFormik({
    initialValues: {
      BILLING_EMAIL: customer?.BILLING_EMAIL || "",
    },
    validationSchema: Yup.object({
      BILLING_EMAIL: Yup.string().email(t("Invalid email address")),
    }),
    onSubmit: async (values) => {
      try {
        const res = await Axios.post("/api/settings/change-billing-email", {
          BILLING_EMAIL: values.BILLING_EMAIL,
        });
        setCustomer({
          ...customer,
          BILLING_EMAIL: res.data?.BILLING_EMAIL,
        });
        message.success(t("Billing email saved!"));
      } catch (error: any) {
        message.error(error.message);
      }
    },
    validateOnBlur: false,
    validateOnChange: false,
  });

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    const errors = await formik.validateForm();
    if (Object.keys(errors).length > 0) {
      message.error(errors.BILLING_EMAIL);
    } else {
      formik.handleSubmit();
    }
  };

  const Informations = [
    "Add an additional email address to automatically forward invoices to your accounting team",
    "Use the search function to quickly find the right invoice",
    "Download individual invoices or multiple at once via bulk download",
  ];

  return (
    <>
      <BasicMeta title={t("Billing")} />
      <div className="grid grid-cols-3 gap-[35px]">
        <div className="bg-white rounded-[8px] col-span-1">
          <div className="h-[65px] text-16 px-[24px] font-semibold border-b border-secondary flex items-center">
            {t("Invoice email")}
          </div>

          <div className="p-[24px] ">
            <form onSubmit={handleSubmit}>
                <div>
                <Input
                name="BILLING_EMAIL"
                placeholder={t("Invoice email")}
                value={formik.values.BILLING_EMAIL}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                
              />
                </div>
              
            <div className="mt-2">
              <Button
                block
                size="large"
                type="primary"
                className="h-[44px] border-0 mt-2"
                htmlType="submit"
                loading={formik.isSubmitting}
                disabled={formik.isSubmitting}
              >
                {t("Save")}
              </Button>
              </div>
            </form>
          </div>
        </div>

        <div className="bg-white rounded-[8px] col-span-2">
          <div className="h-[65px] text-16 px-[24px] font-semibold border-b border-secondary flex items-center">
            {t("Information")}
          </div>

          <div className="p-[24px]">
            <div className="text-14 leading-[33px] text-content flex flex-col gap-[12px]">
              {Informations.map((info, index) => (
                <div key={index} className="flex gap-[12px] items-center">
                  <CheckIcon4 />
                  <span>{t(info)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-span-3">
          <div className="bg-white rounded-[8px]">
            <InvoicesView />
          </div>
        </div>
      </div>
    </>
  );
}

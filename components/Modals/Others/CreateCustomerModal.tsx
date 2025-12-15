import Input from "@/components/Customized/Input";
import Axios from "@/utils/axios";
import { ReloadOutlined } from "@ant-design/icons";
import { message, ModalProps } from "antd";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useState } from "react";
import * as Yup from "yup";
import Modal from "../../Customized/Modal";
import { useTranslations } from "next-intl";

interface CreateCustomerModalProps extends ModalProps {
  onSuccess: () => void;
}

export default function CreateCustomerModal({
  onSuccess,
  ...props
}: CreateCustomerModalProps) {
  const t = useTranslations("AdminCustomers.createCustomer");
  const [loading, setLoading] = useState(false);

  const initialValues = {
    email: "",
    password: "",
  };

  const validationSchema = Yup.object({
    email: Yup.string().email(t("invalidEmail")).required(t("emailRequired")),
    password: Yup.string()
      .min(8, t("passwordMinLength"))
      .required(t("passwordRequired")),
  });

  const generatePassword = () => {
    const charset =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    const length = 12;
    let password = "";
    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return password;
  };

  const handleSubmit = async (
    values: typeof initialValues,
    { resetForm }: any
  ) => {
    try {
      setLoading(true);
      const resp = await Axios.post(
        "/api/admin/customer/create-customer",
        values
      );
      if (resp.data?.success) {
        message.success(t("customerCreatedSuccess"));
        resetForm();
        onSuccess();
      } else {
        message.error(resp.data?.message ?? t("somethingWentWrong"));
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message ?? t("somethingWentWrong"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
    >
      {({ isValid, dirty, setFieldValue, resetForm }) => (
        <Modal
          {...props}
          title={<div className="flex items-center">{t("title")}</div>}
          okButtonProps={{
            className: "bg-gray",
            loading,
            disabled: !isValid || !dirty,
          }}
          cancelButtonProps={{ disabled: loading }}
          onOk={() => {
            const form: any = document.getElementById("create-customer-form");
            if (form)
              form.dispatchEvent(
                new Event("submit", { cancelable: true, bubbles: true })
              );
          }}
          onCancel={() => {
            resetForm();
            // @ts-ignore
            props?.onCancel();
          }}
          okText={t("create")}
          cancelText={t("cancel")}
          maskClosable={false}
        >
          <Form id="create-customer-form">
            <div className="mb-1.5 text-16 font-medium">{t("email")}</div>
            <Field name="email">
              {({ field }: any) => (
                <Input {...field} placeholder="user@example.com" />
              )}
            </Field>
            <ErrorMessage
              name="email"
              component="div"
              className="text-red-500 text-xs mt-1"
            />

            <div className="mt-4 mb-1.5 text-16 font-medium">
              {t("password")}
            </div>
            <Field name="password">
              {({ field }: any) => (
                <Input
                  {...field}
                  placeholder="Minimum 8 characters"
                  suffix={
                    <ReloadOutlined
                      className="cursor-pointer text-primary"
                      onClick={() => {
                        const gen = generatePassword();
                        setFieldValue("password", gen);
                      }}
                    />
                  }
                />
              )}
            </Field>
            <ErrorMessage
              name="password"
              component="div"
              className="text-red-500 text-xs mt-1"
            />
          </Form>
        </Modal>
      )}
    </Formik>
  );
}

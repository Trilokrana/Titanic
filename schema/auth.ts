import { nonWorkDomainsRegex } from "@/data/non-work-mails";
import * as Yup from "yup";

export const CreateAccountSchema = Yup.object({
  email: Yup.string()
    .email("Please enter a valid email")
    .required("This field is mandatory")
    .test({
      message:
        "Please use your business email address only for the registration",
      test: (value) => {
        let regex = nonWorkDomainsRegex;
        return !regex.test(value?.trim() as string);
      },
    }),
});

export const ChangeEmailSchema = Yup.object({
  new_email: Yup.string()
    .email("Please enter a valid email")
    .required("This field is mandatory"),
  repeat_new_email: Yup.string()
    .required("This field is mandatory")
    .oneOf([Yup.ref("new_email")], "Emails do not match"),
  password: Yup.string().required("This field is mandatory"),
});

export const ChangePasswordSchema = Yup.object({
  password: Yup.string().required("This field is mandatory"),
  new_password: Yup.string().required("This field is mandatory"),
  repeat_new_password: Yup.string()
    .required("This field is mandatory")
    .oneOf([Yup.ref("new_password")], "The passwords do not match"),
});

export const CompleteRegistrationSchema = Yup.object({
  password: Yup.string()
    .required("This field is mandatory")
    .min(6, "The password must consist of at least 6 characters"),
  cpassword: Yup.string()
    .required("This field is mandatory")
    .oneOf([Yup.ref("password")], "The passwords do not match"),
});

export const SignInSchema = Yup.object({
  email: Yup.string()
    .email("Please enter a valid email")
    .required("This field is mandatory"),
  password: Yup.string().required("This field is mandatory"),
});

export const TwoFactorAuthSchema = Yup.object({
  otp: Yup.string()
    .min(6, "Please enter the 6 digits")
    .required("This field is mandatory"),
});

export const PersonalInformationSchema = Yup.object({
  FNAME: Yup.string().required("This field is mandatory"),
  LNAME: Yup.string().required("This field is mandatory"),
  COMPANY: Yup.string().required("This field is mandatory"),
  // VAT_REQUIRED: Yup.boolean(),
  VAT_ID: Yup.string().nullable(),
  COUNTRY: Yup.string().required("This field is mandatory"),
  A_DDRESS: Yup.string().required("This field is mandatory"),
  CITY: Yup.string().required("This field is mandatory"),
  POSTAL_CODE: Yup.string().required("This field is mandatory"),
  phone: Yup.string().required("This field is mandatory"),
});

export const EditCustomerModalSchema = Yup.object({
  FNAME: Yup.string().required("This field is mandatory"),
  LNAME: Yup.string().required("This field is mandatory"),
  COMPANY: Yup.string().required("This field is mandatory"),
  // VAT_REQUIRED: Yup.boolean(),
  VAT_ID: Yup.string().nullable(),
  COUNTRY: Yup.string().required("This field is mandatory"),
  A_DDRESS: Yup.string().required("This field is mandatory"),
  CITY: Yup.string().required("This field is mandatory"),
  POSTAL_CODE: Yup.string().required("This field is mandatory"),
  // phone: Yup.string().required("This field is mandatory"),
  // BILLING_ID: Yup.number(),
  MONTHLY_AI_CREDITS: Yup.number().required("This field is mandatory"),
});

export const ChangePhoneSchema = Yup.object({
  phone: Yup.string()
    .required("This field is mandatory")
    .matches(/^[0-9\s-]+$/, "Only digits are allowed")
    .test("valid-length", "Enter a valid phone number", (value) => {
      if (!value) return false;
      const digitsOnly = value.replace(/\D/g, "");
      return digitsOnly.length >= 6 && digitsOnly.length <= 15;
    }),
  dial_code: Yup.string().required("This field is mandatory"),
  password: Yup.string().required("This field is mandatory"),
});

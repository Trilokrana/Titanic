import { DOMAIN_REGEX, URL_REGEX } from "@/utils/regex";
import * as Yup from "yup";

export const CustomizeOrderSchema = Yup.object({
  TARGET_LINK: Yup.string()
    .test({
      message: "Ungültige URL",
      test: (value) => {
        return URL_REGEX.test(value?.trim() as string);
      },
    })
    .required("This field is mandatory"),
  ANCHOR_TEXT: Yup.string().required("This field is mandatory"),
  UPLOAD_FILE: Yup.bool(),
  ARTICLE_HEADLINE: Yup.string().when("UPLOAD_FILE", {
    is: (value: boolean) => value,
    then: (schema) => schema.optional(),
    otherwise: (schema) => schema.required("This field is mandatory"),
  }),
  FILES: Yup.mixed().nullable(),
  DUE_ON: Yup.string().required("This field is mandatory"),
  A_DDITIONAL_INFORMATION: Yup.string(),
});

export const CustomizePressReleaseOrderSchema = Yup.object({
  LINK_TARGET: Yup.string()
    .test({
      message: "Ungültige URL",
      test: (value) => {
        return URL_REGEX.test(value?.trim() as string);
      },
    })
    .required("This field is mandatory"),
  ANCHOR_TEXT: Yup.string().required("This field is mandatory"),
  TYPE: Yup.string().required("This field is mandatory"),
  TOPIC: Yup.string().required("This field is mandatory"),
  TITLE: Yup.string().required("This field is mandatory"),
  LANGUAGE: Yup.string().required("This field is mandatory"),
  COMPANY_NAME: Yup.string().required("This field is mandatory"),
  COMPANY_FNAME: Yup.string().required("This field is mandatory"),
  COMPANY_LNAME: Yup.string().required("This field is mandatory"),
  COMPANY_ADDRESS: Yup.string().required("This field is mandatory"),
  COMPANY_POSTAL_CODE: Yup.string().required("This field is mandatory"),
  COMPANY_CITY: Yup.string().required("This field is mandatory"),
  COMPANY_COUNTRY: Yup.string().required("This field is mandatory"),
  COMPANY_EMAIL: Yup.string()
    .required("This field is mandatory")
    .email("Please enter a valid email!"),
  COMPANY_WEBSITE: Yup.string().required("This field is mandatory"),
  COMPANY_DESCRIPTION: Yup.string().required("This field is mandatory"),
  PC_COMPANY: Yup.string().required("This field is mandatory"),
  PC_FNAME: Yup.string().required("This field is mandatory"),
  PC_LNAME: Yup.string().required("This field is mandatory"),
  PC_ADDRESS: Yup.string().required("This field is mandatory"),
  PC_POSTAL_CODE: Yup.string().required("This field is mandatory"),
  PC_CITY: Yup.string().required("This field is mandatory"),
  PC_COUNTRY: Yup.string().required("This field is mandatory"),
  PC_EMAIL: Yup.string()
    .required("This field is mandatory")
    .email("Please enter a valid email!"),
  FILES: Yup.mixed().nullable().required("This field is mandatory"),
});

export const CustomizeDisavowOrderSchema = Yup.object({
  DOMAIN: Yup.string()
    .matches(DOMAIN_REGEX, "Ungültige Domain")
    .required("This field is mandatory"),
  UPLOAD_FILE: Yup.bool(),
  FILES: Yup.mixed().nullable(),
  A_DDITIONAL_INFORMATION: Yup.string(),
});

export const FinishPackageOrderSchema = Yup.object({
  ORDER_BACKLINK: Yup.string().required("This field is mandatory"),
  EK: Yup.number().required("This field is mandatory"),
});

export const DeliverDisavowOrderSchema = Yup.object({
  FILES: Yup.array()
    .min(1, "At least one file must be uploaded")
    .required("File is required"),
});

export const FinishOrderSchema = Yup.object({
  ORDER_BACKLINK: Yup.string().required("This field is mandatory"),
  EK: Yup.number()
    .required("This field is mandatory")
    .min(0, "Cannot be negative"),
  PRICE: Yup.number()
    .required("This field is mandatory")
    .min(0, "Cannot be negative"),
  PUBLISHER_EMAIL: Yup.string().required("This field is mandatory"),
  PUBLISHER_REQUIREMENTS: Yup.string().optional(),
  PUBLISHER_ID: Yup.string().required("This field is mandatory"),
});

export const OrderFeedbackSchema = Yup.object({
  RATING: Yup.number().required("This field is mandatory"),
  REVIEW: Yup.string(),
});

export const CustomizePackageOrderSchema = Yup.object({
  DETAILS: Yup.array().of(
    Yup.object().shape({
      TARGET_LINK: Yup.string().test({
        message: "Ungültige URL",
        test: (value) => {
          return URL_REGEX.test(value?.trim() as string);
        },
      }),
      ANCHOR_TEXT: Yup.string().when("TARGET_LINK", {
        is: (value: string) => {
          return value?.length > 0;
        },
        then: (schema) => schema.required("This field is mandatory"),
        otherwise: (schema) => schema.optional(),
      }),
    })
  ),
});

export const CustomizeForenlinkOrderSchema = Yup.object({
  DETAILS: Yup.array()
    .of(
      Yup.string().test({
        message: "Ungültige URL",
        test: (value) => {
          return URL_REGEX.test(value?.trim() as string);
        },
      })
    )
    .min(1, "Minimum of 1 backlink"),
});

export const BulkActionOrderSchema = Yup.object({
  ORDERS: Yup.array().of(
    Yup.object({
      ORDER_BACKLINK: Yup.string()
        .required("This field is required!")
        .matches(URL_REGEX, "Ungültige URL"),
    })
  ),
});

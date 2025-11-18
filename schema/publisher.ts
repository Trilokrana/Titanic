import * as Yup from "yup";

export const publisherSiteEditSchema = Yup.object().shape({
  OFFER_ID: Yup.string().required("Offer ID is required"),
  PRODUCT_ID: Yup.string().required("Product ID is required"),
  DOMAIN: Yup.string().required("Domain is required"),
  NOTES: Yup.string().optional(),
  PRICE: Yup.number()
    .typeError("Price must be a number")
    .positive("Price must be a positive number")
    .optional(),
  BUYING_PRICE: Yup.number()
    .typeError("Buying price must be a number")
    .positive("Buying price must be a positive number")
    .optional(),
  BUYING_PRICE_CURRENCY: Yup.string().optional(),
  BUYING_PRICE_EUR_CONVERSION_RATE: Yup.number()
    .typeError("Conversion rate must be a number")
    .positive("Conversion rate must be a positive number")
    .optional(),
  ADVERTISING_LABELLING: Yup.string().optional(),
  LINK_TYPE: Yup.string().optional(),
  IS_RESELLER: Yup.boolean().optional(),
  IS_OWNER: Yup.boolean().optional(),
  DELIVERY_DAYS: Yup.number()
    .integer("Delivery days must be an integer")
    .optional(),
  GUARANTEED_ONLINE_FOR: Yup.string().optional(),
  DISCOUNTS: Yup.string().optional(),
  EXPLICIT_CONTENT: Yup.string().optional(),
  EXPLICIT_SUBJECTS: Yup.array()
    .of(Yup.string())
    .when("EXPLICIT_CONTENT", {
      is: (value: string | undefined) => value === "YES",
      then: (schema) =>
        schema
          .required(
            "Explicit subjects are required when Explicit Content is 'YES'"
          )
          .min(1, "At least one explicit subject is required"),
      otherwise: (schema) => schema.notRequired(),
    }),
  EXPLICIT_BUYING_PRICE: Yup.number()
    .typeError("Buying price must be a number")
    .positive("Buying price must be a positive number")
    .optional(),
});

export const publisherAddSiteSchema = Yup.object().shape({
  PUBLISHER_ID: Yup.string().required("Publisher ID is required"),
  DOMAIN: Yup.string().required("Domain is required"),
  NOTES: Yup.string().nullable(),
  PRICE: Yup.number()
    .positive("Selling Price must be positive")
    .required("Selling Price is required"),
  BUYING_PRICE: Yup.number()
    .positive("Buying price must be positive")
    .required("Buying price is required"),
  BUYING_PRICE_CURRENCY: Yup.string()
    .max(3, "Currency should be 3 characters")
    .required("Currency is required"),
  BUYING_PRICE_EUR_CONVERSION_RATE: Yup.number()
    .positive("Conversion rate must be positive")
    .nullable(),
  SALE: Yup.number().positive("Sale Discount must be positive").nullable(),
  EXPLICIT_SALE: Yup.number()
    .positive("Explicit Sale Discount must be positive")
    .nullable(),
  PA: Yup.number().nullable(),
  DR: Yup.number().nullable(),
  DA: Yup.number().nullable(),
  SI: Yup.number().nullable(),
  LD: Yup.number().nullable(),
  RD: Yup.number().nullable(),
  SS: Yup.number().nullable(),
  AS: Yup.number().nullable(),
  TRAFFIC: Yup.number().nullable(),
  RL_RATIO: Yup.number().nullable(),
  KEYWORDS: Yup.number().nullable(),
  LANGUAGE: Yup.string().nullable(),
  NEW_CATEGORIES: Yup.array()
    .of(Yup.string())
    .min(1, "At least one category is required"),
  NEW_TAGS: Yup.array().of(Yup.string()).min(1, "At least one tag is required"),
  ADVERTISING_LABELLING: Yup.string().nullable(),
  LINK_TYPE: Yup.string().nullable(),
  IS_RESELLER: Yup.boolean().nullable(),
  IS_OWNER: Yup.boolean().nullable(),
  DELIVERY_DAYS: Yup.number()
    .integer("Delivery days must be an integer")
    .nullable(),
  GUARANTEED_ONLINE_FOR: Yup.string().nullable(),
  DISCOUNTS: Yup.string().nullable(),
  EXPLICIT_CONTENT: Yup.string().nullable(),
  EXPLICIT_SUBJECTS: Yup.array()
    .of(Yup.string())
    .when("EXPLICIT_CONTENT", {
      is: (value: string | undefined) => value === "YES",
      then: (schema) =>
        schema
          .required(
            "Explicit subjects are required when Explicit Content is 'YES'"
          )
          .min(1, "At least one explicit subject is required"),
      otherwise: (schema) => schema.notRequired(),
    }),
  EXPLICIT_CONTENT_SURCHARGE: Yup.string().nullable(),
  EXPLICIT_PRICE: Yup.number()
    .positive("Explicit price must be positive")
    .nullable()
    .when("EXPLICIT_CONTENT", {
      is: (value: string) => value === "YES",
      then: (schema) =>
        schema.required(
          "Explicit price is required when Explicit Content is 'YES'"
        ),
      otherwise: (schema) => schema.nullable(),
    }),
  COUNTRY: Yup.string().nullable(),
});

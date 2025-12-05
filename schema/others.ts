import * as Yup from "yup";

export const AddFeedbackSchema = Yup.object().shape({
  RATING: Yup.number().min(1).max(10).required("This field is required"),
  FEEDBACK: Yup.string().max(
    1000,
    "Feedback must be at most 1000 characters long"
  ),
});

export const FeatureRequestSchema = Yup.object().shape({
  FEATURE: Yup.string()
    .max(1000, "This must be at most 1000 characters long")
    .required("This field is required"),
  REASON: Yup.string().max(1000, "This must be at most 1000 characters long"),
  EXAMPLE: Yup.string().max(1000, "This must be at most 1000 characters long"),
});

export const CustomerSubmitBatchSchema = Yup.object().shape({
  CSV_FILE_NAME: Yup.string().required("CSV file is required"),
  FNAME: Yup.string()
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name cannot exceed 50 characters")
    .required("First name is required"),
  LNAME: Yup.string()
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name cannot exceed 50 characters")
    .required("Last name is required"),
  EMAIL: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),
  PHONE: Yup.string().matches(/^\+?[1-9]\d{1,14}$/, "Invalid phone number"),
});

export const CustomerSubmitSingleSiteSchema = Yup.object({
  DOMAIN: Yup.string()
    .matches(
      /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/,
      "Invalid domain"
    )
    .required("Domain is required"),
  PRICE: Yup.number()
    .typeError("Price must be a number")
    .required("Price is required")
    .positive("Price must be positive"),
  CURRENCY: Yup.string().required("Currency is required"),
  NEW_CATEGORIES: Yup.array()
    .of(Yup.string().required("Cannot have an empty category"))
    .min(1, "At least one category is required")
    .required("At least one category is required"),
  NEW_TAGS: Yup.array()
    .of(Yup.string().required("Cannot have an empty tag"))
    .min(1, "At least one tag is required")
    .required("At least one tag is required"),
  LANGUAGE: Yup.string().required("Language is required"),
  LINK_TYPE: Yup.string()
    .oneOf(["DOFOLLOW", "NOFOLLOW", "OPTIONAL"], "Invalid option")
    .required("Link type is required"),
  ADVERTISING_LABELLING: Yup.string()
    .oneOf(["YES", "NO", "OPTIONAL", "OTHER"], "Invalid option")
    .required("Tagging option is required"),
  ADVERTISING_LABELLING_NOTES: Yup.string(),
  DELIVERY_DAYS: Yup.number()
    .typeError("Delivery days must be a number")
    .required("Delivery days are required")
    .positive("Delivery days must be positive")
    .integer("Delivery days must be an integer"),
  GUARANTEED_ONLINE_FOR: Yup.string()
    .oneOf(["LIFETIME", "12", "24", "OTHER"], "Invalid option")
    .required("How long will the article remain online for is required"),
  EXPLICIT_SUBJECTS: Yup.array().of(
    Yup.string().oneOf(
      [
        "CBD/Cannabis",
        "Tobacco/Vape",
        "Gambling/Casino",
        "Adult/Dating",
        "Crypto/Forex",
        "OTHER",
      ],
      "Invalid topic"
    )
  ),
  EXPLICIT_SUBJECTS_NOTES: Yup.string(),
  IS_OWNER: Yup.boolean().nullable(),
  IS_RESELLER: Yup.boolean().nullable(),
  IS_OWNER_NOTES: Yup.string(),
  IS_RESELLER_NOTES: Yup.string(),
  NOTES: Yup.string(),
  DISCOUNTS: Yup.string(),
  EXPLICIT_PRICE: Yup.number()
    .typeError("Explicit price must be a number")
    .nullable()
    .positive("Price must be positive")
    .when("EXPLICIT_SUBJECTS", {
      is: (subjects: string) => subjects && subjects.length > 0,
      then: (schema) =>
        schema.required(
          "Explicit price is required when explicit subjects are selected"
        ),
    }),
});
export const DomainRequestSchema = Yup.object().shape({
  URL: Yup.string()
    .matches(
      /^(https?:\/\/)?(www\.)?[a-zA-Z0-9-]+\.[a-zA-Z]{2,}(\/[a-zA-Z0-9#?&/=.-]*)?$/,
      "Invalid URL format"
    )
    .required("Domain is required"),
  NOTIFY: Yup.boolean().required("This field is required"),
});

import * as Yup from "yup";

export const AdminReviewSchema = Yup.object({
  RATING: Yup.number().required("This field is mandatory"),
  REVIEW: Yup.string(),
  NAME: Yup.string().required("This field is mandatory"),
  DATE: Yup.string().required("This field is mandatory"),
});

export const AdminAddLearningContentSchema = Yup.object().shape({
  VIDEO_URL: Yup.string()
    .url("Invalid URL format")
    .required("Video URL is required"),
  THUMBNAIL_URL: Yup.string().required("Thumbnail URL is required"),
  TITLE: Yup.string().max(300, "Title cannot be more than 300 characters"),
  DESCRIPTION: Yup.string().max(
    1000,
    "Description cannot be more than 1000 characters"
  ),
  CATEGORY: Yup.string(),
  IS_ACTIVE: Yup.boolean().required("Active status is required").default(false),
});

export const AdminCreateIntAccSchema = Yup.object({
  EMAIL: Yup.string()
    .email("Please enter a valid email.")
    .required("This field is mandatory"),
  FNAME: Yup.string().required("This field is mandatory"),
  PASSWORD: Yup.string()
    .required("This field is mandatory")
    .test(
      "min-length",
      "Password must be at least 8 characters long",
      (value) => !!value && value.length >= 8
    )
    .test(
      "uppercase",
      "Password must contain at least one uppercase letter",
      (value) => /[A-Z]/.test(value || "")
    )
    .test(
      "lowercase",
      "Password must contain at least one lowercase letter",
      (value) => /[a-z]/.test(value || "")
    )
    .test(
      "number",
      "Password must contain at least one numeric character",
      (value) => /\d/.test(value || "")
    )
    .test(
      "special-character",
      "Password must contain at least one special character",
      (value) => /[-'/`~!#*$@_%+=.,^&(){}[\]|;:”<>?\\]/.test(value || "")
    ),
  LNAME: Yup.string().required("This field is mandatory"),
  DEPARTMENT: Yup.string().required("This field is mandatory"),
});

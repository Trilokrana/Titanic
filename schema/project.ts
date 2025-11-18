import { DOMAIN_REGEX } from "@/utils/regex";
import * as Yup from "yup";

export const AddProjectSchema = Yup.object({
  DOMAIN: Yup.string()
    .matches(DOMAIN_REGEX, "Ungültige Domain")
    .required("This field is mandatory"),
});

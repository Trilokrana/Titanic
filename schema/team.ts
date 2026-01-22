import * as Yup from "yup";

export const setupTeamSchema = Yup.object().shape({
  teamName: Yup.string()
    .required("Team name is required")
    .max(30, "Team name must be at most 30 characters")
    .matches(
      /^[a-zA-Z0-9]+$/,
      "Team name can only contain alphanumeric characters"
    ),
});

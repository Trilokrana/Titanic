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

export const inviteTeamMemberSchema = Yup.object().shape({
  fname: Yup.string()
    .required("First name is required")
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must be at most 50 characters"),
  lname: Yup.string()
    .required("Last name is required")
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must be at most 50 characters"),
  email: Yup.string()
    .email("Invalid email address")
    .required("Email is required"),
  role: Yup.string()
    .oneOf(["ADMIN", "MANAGER", "VIEWER"], "Invalid role")
    .required("Role is required"),
  projects: Yup.array()
    .of(Yup.string())
    .nullable()
    .test(
      "projects-required",
      "At least one project must be selected",
      function (value) {
        const { role } = this.parent;
        // If role is ADMIN, projects is not required
        if (role === "ADMIN") {
          return true;
        }
        // If role is MANAGER or VIEWER, projects is required
        if (role === "MANAGER" || role === "VIEWER") {
          return !!(value && Array.isArray(value) && value.length > 0);
        }
        // For other cases, allow null/empty
        return true;
      }
    ),
});

export const updateTeamMemberSchema = Yup.object().shape({
  fname: Yup.string()
    .required("First name is required")
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must be at most 50 characters"),
  lname: Yup.string()
    .required("Last name is required")
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must be at most 50 characters"),
  role: Yup.string()
    .oneOf(["ADMIN", "MANAGER", "VIEWER"], "Invalid role")
    .required("Role is required"),
  projects: Yup.array()
    .of(Yup.string())
    .nullable()
    .test(
      "projects-required",
      "At least one project must be selected",
      function (value) {
        const { role } = this.parent;
        // If role is ADMIN, projects is not required
        if (role === "ADMIN") {
          return true;
        }
        // If role is MANAGER or VIEWER, projects is required
        if (role === "MANAGER" || role === "VIEWER") {
          return !!(value && Array.isArray(value) && value.length > 0);
        }
        // For other cases, allow null/empty
        return true;
      }
    ),
});

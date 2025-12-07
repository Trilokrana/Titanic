import { Metadata } from "next";
import Resetpassword from "./data";

export const metadata: Metadata = {
  title: "Reset Password",
  alternates: {
    canonical: "/reset-password",
  },
};

export default function ResetPasswordPage() {
  return <Resetpassword />;
}

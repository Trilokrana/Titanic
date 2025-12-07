import { Metadata } from "next";
import Register from "./data";

export const metadata: Metadata = {
  title: "Send Reset Link",
  alternates: {
    canonical: "/send-reset-link",
  },
};

export default function SendResetLink() {
  return <Register />;
}

import { Metadata } from "next";
import Register from "./data";

export const metadata: Metadata = {
  title: "Choose Password",
  alternates: {
    canonical: "/choose-member-password",
  },
};

export default function ChooseMemberPasswordPage() {
  return <Register />;
}

import { Metadata } from "next";
import Register from "./data";

export const metadata: Metadata = {
  title: "Choose Password",
  alternates: {
    canonical: "/choose-password",
  },
};

export default function ChoosePasswordPage() {
  return <Register />;
}

import { Metadata } from "next";
import Register from "./data";

export const metadata: Metadata = {
  title: "Personal Information",
  alternates: {
    canonical: "/personal-information",
  },
};

export default function PersonalInformationPage() {
  return <Register />;
}

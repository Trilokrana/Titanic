import { Metadata } from "next";
import Register from "./data";

export const metadata: Metadata = {
  title: "Choose Industry",
  alternates: {
    canonical: "/choose-industry",
  },
};

export default function ChooseIndustryPage() {
  return <Register />;
}

import { Metadata } from "next";
import Register from "./data";

export const metadata: Metadata = {
  title: "SEO Experience",
  alternates: {
    canonical: "/seo-experience",
  },
};

export default function SEOExperience() {
  return <Register />;
}

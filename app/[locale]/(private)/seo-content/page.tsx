import { Metadata } from "next";
import SeoContent from "./data";

export const metadata: Metadata = {
  title: "SEO Content",
  alternates: {
    canonical: "/seo-content",
  },
};

export default function SEOContentPage() {
  return <SeoContent />;
}

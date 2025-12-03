import config from "@/config.json";
import { Metadata } from "next";

type MetadataOptions = {
  title?: string;
  description?: string;
  keywords?: string[];
  url?: string;
};

export function generateMetadata({
  title,
  description,
  keywords,
  url,
}: MetadataOptions): Metadata {
  const fullTitle = title
    ? [title, config.site_title].join(" | ")
    : config.site_title;

  const keywordsContent = keywords
    ? keywords.join(",")
    : config.site_keywords.map((it) => it.keyword).join(",");

  const metadata: Metadata = {
    title: fullTitle,
    keywords: keywordsContent,
  };

  if (description) {
    metadata.description = description;
  }

  if (url) {
    metadata.alternates = {
      canonical: config.base_url + url,
    };
  }

  return metadata;
}

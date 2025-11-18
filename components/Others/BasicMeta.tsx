import config from "@/config.json";
import Head from "next/head";

type BasicMetaProps = {
  title?: string;
  description?: string;
  keywords?: string[];
  url?: string;
};

export default function BasicMeta({
  title,
  description,
  keywords,
  url,
}: BasicMetaProps) {
  return (
    <Head>
      <title>
        {title ? [title, config.site_title].join(" | ") : config.site_title}
      </title>
      {/* <meta
        name="description"
        content={description ? description : config.site_description}
      /> */}
      <meta
        name="keywords"
        content={
          keywords
            ? keywords.join(",")
            : config.site_keywords.map((it) => it.keyword).join(",")
        }
      />
      {!!url && <link rel="canonical" href={config.base_url + url} />}
    </Head>
  );
}

'use client'
import { EmptyIllustration } from "@/components/Customized/Illustrations";
import BasicMeta from "@/components/Others/BasicMeta";
import { useTranslations }  from "next-intl";
import { Link } from "@/i18n/routing";

export default function SeoContent() {
  const t = useTranslations("SeoContent");
  return (
    <div>
      <BasicMeta title="SEO Content" />

      <div className="text-content text-22 xl:text-24 font-medium leading-[38px]">
        SEO Content
      </div>

      <div className="mt-5 border border-[#DEE8F4] bg-white rounded-lg h-[calc(100vh-170px)] flex flex-col items-center justify-center">
        <EmptyIllustration />

        <div className="text-primary text-20 font-semibold mt-5">
          {t("SEO content will be available soon")}
        </div>
        <div className="mt-3 text-gray-600 text-14 font-normal max-w-[480px] text-center mb-8">
          {t("We are working hard to finalize our text packages")}
        </div>

        <Link href="/contentlinks">
          <button className="mt-8 w-[300px] h-[40px] bg-[#4BC34B] !text-white font-semibold rounded-md">
            {t("Show available backlinks!")}
          </button>
        </Link>
      </div>
    </div>
  );
}

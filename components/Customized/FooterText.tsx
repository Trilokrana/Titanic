import { getLink } from "@/utils/functions";
import { useTranslations, useLocale } from "next-intl";

export default function FooterText() {
  const t = useTranslations("Dashboard");
  const lang = useLocale();

  return (
    <>
      © 2025 JustScale GmbH {" | "}
      <a href={getLink("Imprint", lang)} className="hover:text-[#E1FF00]">
        {t("Imprint")}
      </a>
      {" | "}
      <a href={getLink("Privacy", lang)} className="hover:text-[#E1FF00]">
        {t("Privacy")}
      </a>
      {" | "}
      <a href={getLink("TC", lang)} className="hover:text-[#E1FF00]">
        {t("T&C")}
      </a>
    </>
  );
}

import { getLink } from "@/utils/functions";
import useTranslation from "next-translate/useTranslation";

export default function LayoutFooter() {
  const { t, lang } = useTranslation("global");

  return (
    <div className="flex items-center justify-between">
      <div className="text-14 text-gray-500">
        © 2025 | {t("Linkbroker is a service of JustScale GmbH")}
      </div>
      <div className="my-[32px] text-14 text-gray-500">
        <a
          target="_blank"
          href={getLink("Imprint", lang)}
          className="hover:text-[#4C4CC3]"
        >
          {t("Imprint")}
        </a>
        {" | "}
        <a
          target="_blank"
          href={getLink("Privacy", lang)}
          className="hover:text-[#4C4CC3]"
        >
          {t("Privacy")}
        </a>
        {" | "}
        <a
          target="_blank"
          href={getLink("TC", lang)}
          className="hover:text-[#4C4CC3]"
        >
          {t("T&C")}
        </a>
      </div>
    </div>
  );
}

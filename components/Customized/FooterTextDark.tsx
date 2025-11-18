import { getLink } from "@/utils/functions";
import {useTranslations} from "next-intl";

export default function FooterTextDark() {
  const { t, lang } = useTranslation("global");

  return (
    <>
      © 2025 JustScale GmbH {" | "}
      <a href={getLink("Imprint", lang)} className="hover:text-[#4C4CC3]">
        Impressum
      </a>
      {" | "}
      <a href={getLink("Privacy", lang)} className="hover:text-[#4C4CC3]">
        Datenschutz
      </a>
      {" | "}
      <a href={getLink("TC", lang)} className="hover:text-[#4C4CC3]">
        {" AGB"}
      </a>
    </>
  );
}

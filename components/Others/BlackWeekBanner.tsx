"use client";

import { useLocale } from "next-intl";

export default function BlackWeekBanner() {
  const lang = useLocale();

  return (
    <div className="rounded-xl overflow-hidden">
      <img
        src={`/assets/svg/${
          lang == "de" ? "black-week-banner-de.svg" : "black-week-banner.svg"
        }`}
        alt="Black Week Banner"
      />
    </div>
  );
}

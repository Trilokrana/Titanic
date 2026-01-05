"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import moment from "moment-timezone";
import clsx from "clsx";

export default function BlackWeekBanner({ noMargin = false }) {
  const lang = useLocale();
  const [hideBanner, setHideBanner] = useState(false);

  useEffect(() => {
    const checkBerlinTime = () => {
      const berlinNow = moment().tz("Europe/Berlin");

      const cutoff = moment
        .tz("Europe/Berlin")
        .year(berlinNow.year())
        .month(11)
        .date(31)
        .endOf("day");

      if (berlinNow.isAfter(cutoff)) {
        setHideBanner(true);
      }
    };

    checkBerlinTime();
    const interval = setInterval(checkBerlinTime, 10_000);

    return () => clearInterval(interval);
  }, []);

  if (hideBanner) return <></>;

  return (
    <div
      className={clsx("col-span-12", {
        "mb-[25px]": !noMargin,
      })}
    >
      <div className="rounded-xl overflow-hidden">
        <img
          src={`/assets/svg/${
            lang === "de" ? "black-week-banner-de.svg" : "black-week-banner.svg"
          }`}
          alt="Black Week Banner"
        />
      </div>
    </div>
  );
}

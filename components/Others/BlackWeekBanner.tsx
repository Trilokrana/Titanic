"use client";

import React, { useEffect, useState } from "react";
import moment from "moment-timezone";
import { useLocale, useTranslations } from "next-intl";
//import useTranslation from "next-translate/useTranslation";

const BLACK_WEEK_START = moment.tz(
  "2025-11-24T00:00:00",
  "Europe/Berlin" // start of Black Week in Germany
);

type TimeLeft = {
  hours: string;
  minutes: string;
  seconds: string;
};

function getTimeLeft(): TimeLeft {
  // current time in Germany
  const now = moment.tz("Europe/Berlin");
  const diff = BLACK_WEEK_START.diff(now);

  if (diff <= 0) {
    return { hours: "00", minutes: "00", seconds: "00" };
  }

  const duration = moment.duration(diff);

  const totalHours = Math.floor(duration.asHours());
  const minutes = duration.minutes();
  const seconds = duration.seconds();

  return {
    hours: String(totalHours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
  };
}

export default function BlackWeekBanner() {
   const t = useTranslations("Backlinks");
     const lang = useLocale();
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => getTimeLeft());

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(getTimeLeft());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-full font-tilt-neon">
      <img
        src={`/assets/svg/${
          lang == "de" ? "black-week-banner-de.svg" : "black-week-banner.svg"
        }`}
        alt="Black Week Banner"
      />

      {/* <div className="absolute left-[70%] md:left-[70%] top-[50%] translate-y-[-50%] text-[#E8FF3C]">
        <div className="w-full text-[0.6rem] sm:text-[0.7rem] md:text-[0.9rem] lg:text-[1.1rem] xl:text-[1.5rem]">
          <div>{lang == "de" ? "Nur noch" : "Only"}</div>
        </div>

        <div className="w-[7.5rem] sm:w-[8.3rem] md:w-[10.5rem] lg:w-[13.2rem] xl:w-[18.8rem] flex justify-start items-center text-left text-[2rem] sm:text-[2.2rem] md:text-[2.8rem] lg:text-[3.5rem] xl:text-[5rem] leading-[1.5rem] sm:leading-[1.8rem] md:leading-[2.2rem] lg:leading-[2.8rem] xl:leading-[3.8rem]">
          <div>
            {timeLeft.hours}:{timeLeft.minutes}:{timeLeft.seconds}
          </div>
        </div>

        <div className="w-full text-right whitespace-nowrap text-[0.6rem] sm:text-[0.7rem] md:text-[0.9rem] lg:text-[1.1rem] xl:text-[1.5rem]">
          <div>{lang == "de" ? "Stunden" : "hours left!"}</div>
        </div>
      </div> */}
    </div>
  );
}
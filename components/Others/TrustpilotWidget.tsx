import Axios from "@/utils/axios";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { TrustpilotStarIcon } from "../Icons";
import axios from "axios";

// Define the props interface
interface TrustpilotWidgetProps {
  compact?: boolean; // Optional prop with a default value
}

const TrustpilotWidget: React.FC<TrustpilotWidgetProps> = ({
  compact = false,
}) => {
  const t = useTranslations("Dashboard");
  const lang = useLocale();
  const [rating, setRating] = useState<string>("4.7");

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(`/api/get-trustpilot-score`);
        setRating(res?.data?.rating);
      } catch (error: any) {
        console.log("TP", error.message);
      }
    })();
  }, []);

  return (
    <a
      href={
        lang === "de"
          ? "https://de.trustpilot.com/review/linkbroker.de"
          : "https://uk.trustpilot.com/review/linkbroker.de"
      }
      target="_blank"
      rel="noopener noreferrer"
    >
      {compact ? (
        <div className="space-y-1">
          <div className="flex h-[18px] gap-1 ml-[2px] max-h-980:hidden">
            <TrustpilotStarIcon />
          </div>
          <div>
            <svg
              width={105}
              height={21}
              viewBox="0 0 105 21"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M20.2058 0.476715H0.541992V20.1405H20.2058V0.476715Z"
                fill="#00B67A"
              />
              <path
                d="M10.163 13.5858L13.2355 12.7665L14.4644 16.6583L10.163 13.5858ZM17.1273 8.66988H11.8016L10.163 3.75394L8.52434 8.66988H3.40356L7.70502 11.7423L6.06637 16.6583L10.3678 13.5858L13.0306 11.7423L17.1273 8.66988Z"
                fill="white"
              />
            </svg>
          </div>
          <div className="flex gap-1">
            <span className="text-[12px] font-semibold text-content">
              {rating}
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-1">
          <div className="flex h-[18px] gap-1 ml-[2px] max-h-980:hidden">
            <TrustpilotStarIcon />
            <span className="text-[14px] font-semibold text-[#475467] dark:text-content">
              Trustpilot
            </span>
          </div>
          <div>
            <svg
              width="105"
              height="21"
              viewBox="0 0 105 21"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M20.2058 0.476715H0.541992V20.1405H20.2058V0.476715Z"
                fill="#00B67A"
              />
              <path
                d="M41.3037 0.476715H21.6399V20.1405H41.3037V0.476715Z"
                fill="#00B67A"
              />
              <path
                d="M62.6028 0.476715H42.939V20.1405H62.6028V0.476715Z"
                fill="#00B67A"
              />
              <path
                d="M83.7007 0.476715H64.0369V20.1405H83.7007V0.476715Z"
                fill="#00B67A"
              />
              <path
                d="M105 0.476715H85.3364V20.1405H105V0.476715Z"
                fill="#00B67A"
              />
              <path
                d="M10.163 13.5858L13.2355 12.7665L14.4644 16.6583L10.163 13.5858ZM17.1273 8.66988H11.8016L10.163 3.75394L8.52434 8.66988H3.40356L7.70502 11.7423L6.06637 16.6583L10.3678 13.5858L13.0306 11.7423L17.1273 8.66988Z"
                fill="white"
              />
              <path
                d="M31.477 13.5858L34.5494 12.7665L35.7784 16.6583L31.477 13.5858ZM38.2364 8.66988H32.9108L31.2721 3.75394L29.6335 8.66988H24.3079L28.6093 11.7423L26.9707 16.6583L31.2721 13.5858L33.9349 11.7423L38.2364 8.66988Z"
                fill="white"
              />
              <path
                d="M52.7746 13.5858L55.847 12.7665L57.076 16.6583L52.7746 13.5858ZM59.534 8.66988H54.2084L52.5697 3.75394L50.9311 8.66988H45.6055L49.9069 11.7423L48.4731 16.6583L52.7746 13.5858L55.4374 11.7423L59.534 8.66988Z"
                fill="white"
              />
              <path
                d="M73.8688 13.5858L76.9413 12.7665L78.1703 16.6583L73.8688 13.5858ZM80.8331 8.66988H75.5075L73.8688 3.75394L72.2301 8.66988H66.9045L71.206 11.7423L69.5673 16.6583L73.8688 13.5858L76.5316 11.7423L80.8331 8.66988Z"
                fill="white"
              />
              <path
                d="M95.1745 13.5858L98.2469 12.7665L99.4759 16.6583L95.1745 13.5858ZM101.934 8.66988H96.6083L94.9696 3.75394L93.5358 8.66988H88.2102L92.5117 11.7423L90.873 16.6583L95.1745 13.5858L97.8373 11.7423L101.934 8.66988Z"
                fill="white"
              />
            </svg>
          </div>
          <div className="flex gap-1">
            <span className="text-[12px]  text-[#515D6A] dark:text-content">
              {t("Excellent")}
            </span>
            <span className="text-[12px] font-semibold text-content">
              {rating}
            </span>
          </div>
        </div>
      )}
    </a>
  );
};

export default TrustpilotWidget;

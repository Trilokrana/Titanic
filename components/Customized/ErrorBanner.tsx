import Axios from "@/utils/axios";
import { Alert } from "antd";
import clsx from "clsx";
import {useTranslations} from "next-intl";
import { Inter } from "next/font/google";
import { useEffect, useState } from "react";
import Marquee from "react-fast-marquee";

const inter = Inter({ subsets: ["latin"] });

export default function ErrorBanner({
  containerProps = {},
}: {
  containerProps?: any;
}) {
  const t = useTranslations("global");
  const [loading, setLoading] = useState(true);
  const [showError, setShowError] = useState(false);

  const checkError = async () => {
    const resp = await Axios.get("/api/configs/show-error").then(
      (res) => res.data
    );

    if (resp?.data?.length) {
      setShowError(resp?.data?.[0]?.BOOL_VALUE);
    }

    setLoading(false);
  };

  useEffect(() => {
    if (loading) {
      checkError();
    }
  }, [loading]);

  if (!showError) {
    return null;
  }

  return (
    <div {...containerProps}>
      {" "}
      <Alert
        icon={
          <svg
            width={38}
            height={38}
            viewBox="0 0 38 38"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g opacity="0.3">
              <rect
                x={6}
                y={6}
                width={26}
                height={26}
                rx={13}
                stroke="#DC6803"
                strokeWidth={2}
              />
            </g>
            <g opacity="0.1">
              <rect
                x={1}
                y={1}
                width={36}
                height={36}
                rx={18}
                stroke="#DC6803"
                strokeWidth={2}
              />
            </g>
            <g clipPath="url(#clip0_3939_4456)">
              <path
                d="M19.0003 15.6665V18.9998M19.0003 22.3332H19.0087M27.3337 18.9998C27.3337 23.6022 23.6027 27.3332 19.0003 27.3332C14.398 27.3332 10.667 23.6022 10.667 18.9998C10.667 14.3975 14.398 10.6665 19.0003 10.6665C23.6027 10.6665 27.3337 14.3975 27.3337 18.9998Z"
                stroke="#DC6803"
                strokeWidth="1.66667"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
            <defs>
              <clipPath id="clip0_3939_4456">
                <rect
                  width={20}
                  height={20}
                  fill="white"
                  transform="translate(9 9)"
                />
              </clipPath>
            </defs>
          </svg>
        }
        className={clsx("bg-[#FFFCF5]", inter.className)}
        message={
          window?.innerWidth < 800 ? (
            <Marquee pauseOnHover gradient={false}>
              <span className="text-[#B54708] font-semibold ml-10 mr-1">
                {t("Technical problems reported")}
              </span>{" "}
              <span className="text-[#DC6803]">
                {t(
                  "The user experience may be affected at the moment We are on it"
                )}
              </span>
            </Marquee>
          ) : (
            <div className="whitespace-nowrap">
              <span className="text-[#B54708] font-bold mr-1">
                {t("Technical problems reported")}
              </span>{" "}
              <span className="text-[#DC6803]">
                {t(
                  "The user experience may be affected at the moment We are on it"
                )}
              </span>
            </div>
          )
        }
        banner
        closable
      />
    </div>
  );
}

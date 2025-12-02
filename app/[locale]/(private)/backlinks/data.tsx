"use client";
import Button from "@/components/Customized/Button";
import Input from "@/components/Customized/Input";
import {
    ArrowSquareRightIcon,
    PrimeIcon,
    XIcon,
    ZapFastIcon,
} from "@/components/Icons";
import BasicMeta from "@/components/Others/BasicMeta";
import BlackWeekBanner from "@/components/Others/BlackWeekBanner";
import ProductsTable from "@/components/Tables/ProductsTable";
import Axios from "@/utils/axios";
import { CheckCircleIcon } from "@heroicons/react/24/outline";
import { ConfigProvider, message, Segmented, Tabs } from "antd";
import clsx from "clsx";
import { useLocale, useTranslations } from "next-intl";
//import useTranslation from "next-translate/useTranslation";r
import { Inter } from "next/font/google";

import { usePathname, useSearchParams } from 'next/navigation';
import { useRouter } from "@/i18n/routing";
import { useEffect, useRef, useState } from "react";
import styled from "styled-components";

const inter = Inter({ subsets: ["latin"] });

const StyledSegmented = styled(Segmented)`
  .ant-segmented-group {
    gap: 12px;
  }
  .ant-segmented-item {
    height: 40px;
    position: relative;

    display: flex;
    justify-content: center;
    align-items: center;
  }
  .ant-segmented-item:hover {
    height: 40px;
  }
  .ant-segmented-item-label {
    color: #475467;
    font-weight: 400;
  }
  .ant-segmented-item-selected {
    box-shadow: none;

    .ant-segmented-item-label {
      color: #475467;
      font-weight: 500;
    }
  }
  .ant-segmented-item-label {
    line-height: 40px;
    padding-left: 12px;
    padding-right: 12px;

    display: flex;
    justify-content: center;
    align-items: center;
  }
`;

const StyledButton = styled.button`
  opacity: 0;
  animation: fadeIn 2s forwards;

  @keyframes fadeIn {
    to {
      opacity: 1;
    }
  }
  &:hover {
    transform: scale(1.05);
  }
`;

const StyledSendButton = styled(Button)`
  opacity: 0;
  animation: fadeIn 2s forwards;

  @keyframes fadeIn {
    to {
      opacity: 1;
    }
  }
  &:hover {
    transform: scale(1.05);
    background: #e1ff00 !important;
    border-color: #e1ff00 !important;
    color: #0b0b17 !important;
  }
`;

const StyledInput = styled(Input)`
  background: #ffffff1a !important;
  outline: none !important;
  border: none !important;
  &:focus {
    background: #ffffff1a !important;
    color: #fff !important;
  }
`;

type IData = {
    newProductsCount: number;
    explicitProductsCount: number;
};

export default function Backlinks() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const t = useTranslations("Backlinks");
    const lang = useLocale();
    const tableRef = useRef(null);

    const [tab, setTab] = useState("ALL");
    const [loading, setLoading] = useState(false);
    const [isPrimeBannerHidden, setIsPrimeBannerHidden] = useState(true);
    const [isDomainBannerHidden, setIsDomainBannerHidden] = useState(true);
    const [isExplicitBannerHidden, setIsExplicitBannerHidden] = useState(true);
    const [isPrBannerHidden, setIsPrBannerHidden] = useState(true);
    const [requestDomain, setRequestDomain] = useState("");
    const [requestDomainLoading, setRequestDomainLoading] = useState(false);

    const [data, setData] = useState<IData>({
        newProductsCount: 0,
        explicitProductsCount: 0,
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            const res = await Axios.get("/api/contentlinks/get-counts");
            setData(res.data);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    const setBannerExpiry = (key: string) => {
        const expireDate = new Date();
        expireDate.setDate(expireDate.getDate() + 15);
        localStorage.setItem(key, expireDate.toISOString());
    };

    const isBannerHidden = (key: string) => {
        const expireDateStr = localStorage.getItem(key);

        if (!expireDateStr) {
            return false;
        }
        const expireDate = new Date(expireDateStr);
        const currentDate = new Date();
        return currentDate < expireDate;
    };

    const handlePrimeBannerActionClick = () => {
        if (tab !== "PRIME") {
            setTab("PRIME");
        } else {
            if (tableRef.current) {
                // @ts-ignore
                tableRef.current.scrollIntoView({ behavior: "smooth" });
            }
        }
    };

    const handleExplicitBannerActionClick = () => {
        if (tab !== "EXPLICIT") {
            setTab("EXPLICIT");
        } else {
            if (tableRef.current) {
                // @ts-ignore
                tableRef.current.scrollIntoView({ behavior: "smooth" });
            }
        }
    };

    const handlePrBannerActionClick = () => {
        if (tab !== "PR") {
            setTab("PR");
        } else {
            if (tableRef.current) {
                // @ts-ignore
                tableRef.current.scrollIntoView({ behavior: "smooth" });
            }
        }
    };

    const handleDomainRequest = async () => {
        try {
            if (requestDomain.trim() === "") return;
            setRequestDomainLoading(true);
            const res = await Axios.post(`/api/others/domain-request`, {
                URL: requestDomain,
                NOTIFY: true,
            });
            setRequestDomain("");
            message.success("Thank you! Your request has been submitted.");
        } catch (error: any) {
            console.log(error.message);
        } finally {
            setRequestDomainLoading(false);
        }
    };

    useEffect(() => {
        setIsPrimeBannerHidden(isBannerHidden("PRIME_BANNER_HIDDEN_UNTIL"));
        setIsExplicitBannerHidden(isBannerHidden("EXPLICIT_BANNER_HIDDEN_UNTIL"));
        setIsDomainBannerHidden(
            isBannerHidden("DOMAIN_REQUEST_BANNER_HIDDEN_UNTIL")
        );
        setIsPrBannerHidden(isBannerHidden("PR_BANNER_HIDDEN_UNTIL"));
        fetchData();
    }, []);

    //   useEffect(() => {
    //     if (
    //       !!router?.query?.tab &&
    //       ["ALL", "PRIME", "DEALS", "NEW", "EXPLICIT", "SPECIAL_TOPICS"].includes(
    //         router?.query?.tab as string
    //       )
    //     ) {
    //       let _tab =
    //         router?.query?.tab == "SPECIAL_TOPICS"
    //           ? "EXPLICIT"
    //           : router?.query?.tab;
    //       setTab(_tab as string);
    //       router.replace(router.pathname);
    //     }
    //   }, [router?.query?.tab]);
    useEffect(() => {

        const tabParam = searchParams.get('tab');

        if (
            tabParam &&
            ["ALL", "PRIME", "DEALS", "NEW", "EXPLICIT", "SPECIAL_TOPICS"].includes(tabParam)
        ) {
            let _tab = tabParam === "SPECIAL_TOPICS" ? "EXPLICIT" : tabParam;

            setTab(_tab);

            router.replace(pathname);
        }
    }, [searchParams, pathname, router]);
    const TabsList = [
        {
            value: "ALL",
            label: "Portfolio",
        },
        {
            value: "PRIME",
            label: <PrimeIcon />,
        },
        {
            value: "DEALS",
            label: "Deals",
        },
        {
            value: "NEW",
            label: (
                <div className="text-left">
                    <div>{t("New")}</div>
                    {!loading && (
                        <div className="absolute -top-1 -right-2 text-[#4C4CC3] bg-[#F5F8FA] rounded-2xl px-[6px] h-[16px] text-[8px] font-[800] flex items-center">
                            {data.newProductsCount}
                        </div>
                    )}
                </div>
            ),
        },
        {
            value: "EXPLICIT",
            label: t("Special Topics"),
        },
        {
            value: "NOFOLLOW",
            label: t("Nofollow"),
        },
    ];

    return (
        <div className={"w-full text-[#475467] " + inter.className}>
            <BasicMeta title={t("Contentlinks")} url="/contentlinks" />

            <ConfigProvider
                theme={{
                    token: {
                        fontFamily: inter.style.fontFamily,
                        borderRadius: 4,
                    },
                    components: {
                        Button: {
                            defaultBg: "#F5F8FA",
                            defaultActiveBg: "#f1f4f6",
                            defaultHoverBg: "#f1f4f6",
                            defaultActiveColor: "#475467",
                            defaultHoverColor: "#475467",
                            fontSize: 12,
                            fontWeightStrong: 500,
                        },
                        Segmented: {
                            trackBg: "white",
                            itemSelectedBg: "#F5F8FA",
                            itemHoverBg: "#FAFBFC",
                            itemActiveBg: "#F5F8FA",
                        },
                        Select: {
                            colorTextPlaceholder: "#475467",
                            fontSize: 12,
                            fontWeightStrong: 500,
                            selectorBg: "#F5F8FA",
                        },
                        Input: {
                            colorTextPlaceholder: "#475467",
                            fontSize: 12,
                            fontWeightStrong: 500,
                        },
                        Table: {
                            borderColor: "#EAECF0",
                            headerBg: "white",
                            headerSplitColor: "transparent",
                            cellPaddingBlock: 16,
                            cellPaddingInline: 24,
                            rowHoverBg: "#FAFBFC",
                        },
                        Pagination: {
                            itemActiveBg: "#F9FAFB",
                            fontSize: 120,
                        },
                        Menu: {
                            fontSize: 12,
                            padding: 16,
                            itemHeight: 34,
                        },
                    },
                }}
            >
                <div className="col-span-12 mb-[25px]">
                    <BlackWeekBanner />
                </div>

                <div className="bg-white min-h-[50px] px-[16px] py-[8px] rounded-[6px] flex items-center">
                    <StyledSegmented
                        options={TabsList.map((i) => ({
                            ...i,
                            label: typeof i.label == "string" ? t(i.label) : i.label,
                        }))}
                        value={tab}
                        onChange={(value) => {
                            setTab(value as string);
                        }}
                    />
                </div>

                {/* Explicit Banner starts */}
                {/* <div
          className={clsx(
            "w-full bg-[#162145] text-white rounded-md mt-[25px] flex items-center overflow-hidden relative",
            {
              hidden:
                isExplicitBannerHidden || (tab !== "ALL" && tab !== "EXPLICIT"),
            }
          )}
        >
          <div className="min-w-[520px] space-y-[20px] px-[20px] py-[20px]">
            <div>
              <div className="text-[24px] whitespace-nowrap">
                <span className="text-[#E1FF00] font-bold">{t("ExNew:")} </span>
                <span className="font-normal">
                  {t("Publish special topics!")}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 max-w-[500px]">
              <div className="h-[28px] flex gap-1 items-center justify-center bg-[#FFFFFF1A] max-w-fit px-2 rounded-2xl">
                <CheckCircleIcon className="w-4 stroke-[#E1FF00]" />
                <span className="text-[12px]">{t("Gambling & Casino")}</span>
              </div>
              <div className="h-[28px] flex gap-1 items-center justify-center bg-[#FFFFFF1A] max-w-fit px-2 rounded-2xl">
                <CheckCircleIcon className="w-4 stroke-[#E1FF00]" />
                <span className="text-[12px]">{t("Smoking & Vape")}</span>
              </div>
              <div className="h-[28px] flex gap-1 items-center justify-center bg-[#FFFFFF1A] max-w-fit px-2 rounded-2xl">
                <CheckCircleIcon className="w-4 stroke-[#E1FF00]" />
                <span className="text-[12px]">{t("Dating & Adult")}</span>
              </div>
              <div className="h-[28px] flex gap-1 items-center justify-center bg-[#FFFFFF1A] max-w-fit px-2 rounded-2xl">
                <CheckCircleIcon className="w-4 stroke-[#E1FF00]" />
                <span className="text-[12px]">{t("CBD & Cannabis")}</span>
              </div>
              <div className="h-[28px] flex gap-1 items-center justify-center bg-[#FFFFFF1A] max-w-fit px-2 rounded-2xl">
                <CheckCircleIcon className="w-4 stroke-[#E1FF00]" />
                <span className="text-[12px]">{t("Crypto & Forex")}</span>
              </div>
            </div>
            <div>
              <StyledButton
                onClick={handleExplicitBannerActionClick}
                className="h-[38px] w-[168px] whitespace-nowrap px-[18px] rounded-md text-[#475467] text-16 font-semibold bg-[#E1FF00] border border-[#E1FF00]"
              >
                {t("Discover now!")}
              </StyledButton>
            </div>
          </div>

          <div className="flex absolute left-[600px] gap-7 w-[640px] items-center justify-center px-6 py-5 rounded-lg bg-slate-50 bg-opacity-10 rotate-[-0.16570502717309432rad] shadow-[0px_4px_4px_rgba(0,0,0,0.25)]">
            <div className="flex gap-9 items-center self-stretch my-auto min-w-[240px] max-md:max-w-full">
              <svg
                width="88"
                height="88"
                viewBox="0 0 88 88"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="object-contain shrink-0 self-stretch my-auto aspect-square w-[76px] rotate-[0.15rad]"
              >
                <g clip-path="url(#clip0_3249_24775)">
                  <path
                    d="M54.9399 28.6406L54.9556 28.638M59.3788 55.1824L59.3944 55.1798M28.3981 33.0795L28.4138 33.0768M43.7579 43.3503L43.7735 43.3477M32.837 59.6212L32.8526 59.6186M35.4736 74.4273L61.7031 70.0407C66.9495 69.1633 69.5727 68.7246 71.4058 67.3685C73.0183 66.1756 74.2117 64.5029 74.815 62.59C75.5009 60.4154 75.0622 57.7922 74.1848 52.5458L69.7982 26.3163C68.9208 21.0699 68.4821 18.4467 67.126 16.6136C65.9331 15.0011 64.2604 13.8077 62.3475 13.2044C60.1729 12.5185 57.5497 12.9572 52.3033 13.8346L26.0738 18.2212C20.8274 19.0986 18.2042 19.5373 16.3711 20.8934C14.7586 22.0863 13.5652 23.759 12.9619 25.6719C12.276 27.8465 12.7147 30.4697 13.5921 35.7161L17.9787 61.9456C18.8561 67.192 19.2948 69.8152 20.6509 71.6483C21.8438 73.2608 23.5165 74.4542 25.4294 75.0575C27.604 75.7434 30.2272 75.3047 35.4736 74.4273ZM55.7206 28.5101C55.7927 28.9412 55.5016 29.3492 55.0705 29.4213C54.6394 29.4934 54.2314 29.2023 54.1593 28.7712C54.0872 28.3401 54.3783 27.9321 54.8094 27.86C55.2405 27.7879 55.6485 28.079 55.7206 28.5101ZM60.1594 55.0519C60.2315 55.483 59.9404 55.891 59.5093 55.9631C59.0782 56.0352 58.6702 55.7441 58.5981 55.313C58.526 54.8819 58.8171 54.4739 59.2482 54.4018C59.6793 54.3297 60.0873 54.6207 60.1594 55.0519ZM29.1788 32.9489C29.2509 33.38 28.9598 33.788 28.5287 33.8601C28.0976 33.9322 27.6896 33.6411 27.6175 33.21C27.5454 32.7789 27.8365 32.3709 28.2676 32.2988C28.6987 32.2267 29.1067 32.5178 29.1788 32.9489ZM44.5385 43.2198C44.6106 43.6509 44.3196 44.0588 43.8884 44.1309C43.4573 44.203 43.0494 43.912 42.9773 43.4809C42.9051 43.0497 43.1962 42.6418 43.6273 42.5697C44.0585 42.4976 44.4664 42.7886 44.5385 43.2198ZM33.6176 59.4907C33.6897 59.9218 33.3986 60.3298 32.9675 60.4019C32.5364 60.474 32.1284 60.1829 32.0563 59.7518C31.9842 59.3207 32.2753 58.9127 32.7064 58.8406C33.1375 58.7685 33.5455 59.0596 33.6176 59.4907Z"
                    stroke="#D5D7DD"
                    stroke-width="4.95537"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_3249_24775">
                    <rect
                      width="75.9823"
                      height="75.9823"
                      fill="white"
                      transform="translate(0.149902 12.9269) rotate(-9.4942)"
                    />
                  </clipPath>
                </defs>
              </svg>

              <svg
                width="88"
                height="88"
                viewBox="0 0 88 88"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="object-contain shrink-0 self-stretch my-auto aspect-square w-[76px] rotate-[0.15rad]"
              >
                <g clip-path="url(#clip0_3249_24777)">
                  <path
                    d="M74.7159 52.9351C66.5865 51.6924 58.2971 53.5372 51.4591 58.097C56.0427 54.3155 67.6134 43.2322 66.9748 28.0347C53.8613 35.8565 49.2385 45.9842 47.6152 51.8386C48.4886 44.6537 48.4062 30.1771 37.4381 15.1135C31.9793 32.9243 36.5987 46.6307 39.7642 53.1516C36.3337 48.1997 28.6578 40.0715 13.7221 36.9979C18.065 51.5186 32.5993 58.2246 38.1659 60.3202C30.2163 58.2334 21.7777 59.1861 14.495 63.0064C23.3433 70.1245 33.1392 67.9475 37.9824 66.2662C34.8682 68.1826 32.3865 70.4581 30.5128 74.6575C44.9915 72.2361 46.8924 64.7761 46.8924 64.7761C46.8924 64.7761 54.18 70.6994 64.6214 68.9532C62.76 66.3803 59.9509 64.1309 55.7962 62.3929C60.921 62.3268 68.6558 62.558 74.6936 52.9388L74.7159 52.9351Z"
                    stroke="#E1FF00"
                    stroke-width="3.82812"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M49.4284 76.5333L47.6846 66.1062"
                    stroke="#E1FF00"
                    stroke-width="4.95537"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_3249_24777">
                    <rect
                      width="75.9823"
                      height="75.9823"
                      fill="white"
                      transform="translate(0.28418 13.0032) rotate(-9.4942)"
                    />
                  </clipPath>
                </defs>
              </svg>

              <svg
                width="88"
                height="89"
                viewBox="0 0 88 89"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="object-contain shrink-0 self-stretch my-auto aspect-square w-[76px] rotate-[0.15rad]"
              >
                <g clip-path="url(#clip0_3249_24781)">
                  <path
                    d="M74.643 30.4972L30.1562 56.3727L34.6343 64.0716L79.1211 38.196L74.643 30.4972Z"
                    stroke="#D5D7DD"
                    stroke-width="3.73386"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M26.2144 58.6646L30.6993 66.3706"
                    stroke="#D5D7DD"
                    stroke-width="3.73386"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M63.1499 37.1891L67.6324 44.88"
                    stroke="#D5D7DD"
                    stroke-width="3.73386"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M22.2969 60.949L26.7668 68.6575"
                    stroke="#D5D7DD"
                    stroke-width="3.73386"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M19.4403 56.0116C23.9971 43.6438 3.72204 48.2137 8.05027 36.4272"
                    stroke="#D5D7DD"
                    stroke-width="3.73386"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M27.9257 51.0861C30.9451 42.8853 17.5022 45.9093 20.371 38.1061"
                    stroke="#D5D7DD"
                    stroke-width="3.73386"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_3249_24781">
                    <rect
                      width="75.9823"
                      height="75.9823"
                      fill="white"
                      transform="translate(0.417969 13.0793) rotate(-9.4942)"
                    />
                  </clipPath>
                </defs>
              </svg>

              <svg
                width="89"
                height="89"
                viewBox="0 0 89 89"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="object-contain shrink-0 self-stretch my-auto aspect-square w-[76px] rotate-[0.15rad]"
              >
                <g clip-path="url(#clip0_3249_24790)">
                  <path
                    d="M34.1332 31.6136L47.4041 29.3942C51.2843 28.7453 54.9559 31.3647 55.6048 35.245C56.2538 39.1252 53.6343 42.7968 49.7541 43.4457L36.4832 45.6651L51.3153 43.1846C55.1956 42.5357 58.8672 45.1552 59.5161 49.0354C60.165 52.9156 57.5455 56.5872 53.6653 57.2361L38.8331 59.7167M34.1332 31.6136L29.4494 32.3969M34.1332 31.6136L38.8331 59.7167M38.8331 59.7167L34.1493 60.5M34.9112 26.6686L35.6945 31.3525M40.3944 59.4556L41.1777 64.1394M44.2789 25.102L45.0622 29.7858M49.7621 57.8889L50.5454 62.5728M75.5152 39.1375C78.3993 56.3829 66.7571 72.7011 49.5117 75.5852C32.2663 78.4693 15.948 66.8272 13.0639 49.5817C10.1798 32.3363 21.822 16.0181 39.0674 13.1339C56.3129 10.2498 72.6311 21.892 75.5152 39.1375Z"
                    stroke="white"
                    stroke-opacity="0.8"
                    stroke-width="4.95537"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_3249_24790">
                    <rect
                      width="75.9823"
                      height="75.9823"
                      fill="white"
                      transform="translate(0.551758 13.1556) rotate(-9.4942)"
                    />
                  </clipPath>
                </defs>
              </svg>

              <svg
                width="89"
                height="89"
                viewBox="0 0 89 89"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="object-contain shrink-0 self-stretch my-auto aspect-square w-[76px] rotate-[0.15rad]"
              >
                <g clip-path="url(#clip0_3249_24792)">
                  <circle
                    cx="44.4225"
                    cy="44.4361"
                    r="32.4866"
                    transform="rotate(-9.4942 44.4225 44.4361)"
                    stroke="white"
                    stroke-opacity="0.8"
                    stroke-width="4.95537"
                  />
                  <path
                    d="M66.1931 49.8744L62.5872 50.4775L61.6966 45.1524L56.3436 46.0476L55.7312 42.3858L61.0842 41.4905L60.189 36.1375L63.7949 35.5344L64.6902 40.8875L70.0712 39.9876L70.6836 43.6494L65.3026 44.5493L66.1931 49.8744Z"
                    fill="white"
                    fill-opacity="0.8"
                  />
                  <path
                    d="M36.5602 41.1428C36.375 40.0356 36.4999 38.9449 36.9348 37.8705C37.379 36.7833 38.1333 35.8491 39.1977 35.0678C40.2732 34.2847 41.5915 33.7627 43.1526 33.5016C44.4702 33.2812 45.6559 33.2593 46.7098 33.4359C47.7637 33.6125 48.6737 33.9497 49.4398 34.4476C50.2041 34.9344 50.8107 35.5329 51.2596 36.2432C51.7066 36.9424 52.0014 37.7182 52.1439 38.5708C52.3254 39.6558 52.2051 40.6718 51.783 41.6188C51.372 42.5639 50.6582 43.4003 49.6418 44.128C50.644 44.336 51.5051 44.6871 52.2251 45.1813C52.9433 45.6644 53.5231 46.2731 53.9646 47.0073C54.4153 47.7287 54.7203 48.5654 54.8795 49.5176C55.1128 50.9127 54.9871 52.2369 54.5025 53.4903C54.0159 54.7325 53.1731 55.784 51.9741 56.6447C50.775 57.5053 49.2897 58.0838 47.5182 58.3801C45.6802 58.6875 44.0543 58.6293 42.6404 58.2056C41.2265 57.7819 40.0939 57.0665 39.2426 56.0594C38.3894 55.0411 37.8462 53.8345 37.6129 52.4394C37.1148 49.4611 38.1793 47.1831 40.8064 45.6056C38.3589 44.9223 36.9435 43.4347 36.5602 41.1428ZM50.3067 50.1458C50.1623 49.2822 49.8592 48.5589 49.3975 47.976C48.9358 47.3931 48.3552 46.9837 47.6556 46.7479C46.9561 46.512 46.2077 46.4608 45.4105 46.5941C44.2812 46.783 43.3975 47.3177 42.7594 48.1984C42.1214 49.079 41.9153 50.1947 42.1412 51.5455C42.2856 52.4091 42.5905 53.1435 43.0559 53.7485C43.5306 54.3407 44.1084 54.7676 44.7896 55.0293C45.4689 55.2799 46.1905 55.3413 46.9544 55.2135C47.7295 55.0839 48.3965 54.7846 48.9554 54.3155C49.5143 53.8464 49.9154 53.2501 50.1586 52.5266C50.4018 51.803 50.4512 51.0094 50.3067 50.1458ZM43.7828 36.657C42.742 36.8311 41.9552 37.2984 41.4223 38.0591C40.8986 38.8068 40.7219 39.6899 40.8922 40.7086C41.0496 41.6497 41.5077 42.3812 42.2665 42.903C43.0234 43.4138 43.9167 43.5831 44.9464 43.4109C45.4668 43.3238 45.9235 43.1621 46.3164 42.9257C46.7205 42.6874 47.0479 42.3993 47.2987 42.0614C47.5587 41.7106 47.7384 41.3221 47.8378 40.8957C47.9354 40.4583 47.9435 39.996 47.862 39.5088C47.7527 38.8556 47.5051 38.2937 47.1192 37.8234C46.7443 37.3511 46.2661 37.01 45.6846 36.7999C45.1032 36.5898 44.4692 36.5422 43.7828 36.657Z"
                    fill="white"
                    fill-opacity="0.8"
                  />
                  <path
                    d="M30.2699 58.534L27.7424 43.4208C25.2912 46.0501 23.5784 47.4463 22.6041 47.6092C22.1391 47.687 21.6933 47.5737 21.2668 47.2695C20.8496 46.9523 20.6002 46.5501 20.5187 46.0629C20.4243 45.4983 20.532 45.0534 20.8419 44.7285C21.1518 44.4035 21.7199 43.9556 22.5464 43.3849C23.7805 42.5298 24.7379 41.6868 25.4184 40.8559C26.11 40.0232 26.6936 39.1232 27.1692 38.1559C27.6448 37.1886 27.96 36.5896 28.1149 36.3588C28.2698 36.128 28.6075 35.9691 29.1278 35.8821C29.7147 35.784 30.2232 35.9322 30.6534 36.3269C31.0836 36.7216 31.3654 37.3176 31.4987 38.1147L34.6789 57.1308C35.0511 59.3562 34.4788 60.5958 32.9619 60.8495C32.2865 60.9624 31.706 60.8262 31.2205 60.4407C30.7349 60.0553 30.418 59.4197 30.2699 58.534Z"
                    fill="white"
                    fill-opacity="0.8"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_3249_24792">
                    <rect
                      width="75.9823"
                      height="75.9823"
                      fill="white"
                      transform="translate(0.686523 13.2317) rotate(-9.4942)"
                    />
                  </clipPath>
                </defs>
              </svg>
            </div>
          </div>

          <button
            onClick={() => {
              setBannerExpiry("EXPLICIT_BANNER_HIDDEN_UNTIL");
              setIsExplicitBannerHidden(true);
            }}
            className="h-[26px] w-[26px] rounded-full flex justify-center z-20 items-center absolute right-3 top-3 border border-[#FFFFFF80]"
          >
            <XIcon className="stroke-[#FFFFFF80] hover:stroke-[#E1FF00]" />
          </button>
        </div> */}
                {/* Explicit Banner ends */}

                {/* Prime Banner starts */}
                {/* <div
          className={clsx(
            "w-full bg-[#162145] text-white rounded-md mt-[25px] flex items-center overflow-hidden relative",
            {
              hidden: isPrimeBannerHidden || (tab !== "ALL" && tab !== "PRIME"),
            }
          )}
        >
          <div className="min-w-[520px] space-y-[20px] px-[20px] py-[20px]">
            <div>
              <div className="text-[24px] whitespace-nowrap">
                <span className="text-[#24ABE2] font-bold italic">
                  {t("PRIME")}{" "}
                </span>
                <span className="text-[#FFB351] font-bold">
                  {t("is here!")}{" "}
                </span>
                <span className="font-normal">
                  {t("Build your backlinks even faster now!")}
                </span>
              </div>
            </div>
            <div className="text-[14px] font-[400]">
              <p>
                {t(
                  "All publishers marked with 'PRIME' deliver your backlink within 3 business days."
                )}
              </p>
              <p>
                {t(
                  "Additionally, PRIME publishers have exceptionally high acceptance rates."
                )}
              </p>
            </div>
            <div>
              <StyledButton
                onClick={handlePrimeBannerActionClick}
                className="h-[38px] w-[168px] whitespace-nowrap px-[18px] rounded-md text-[#162145] text-16 font-semibold bg-[#FFB351] border border-[#FFB351]"
              >
                {t("Discover now!")}
              </StyledButton>
            </div>
          </div>

          <div className="flex absolute left-[720px] gap-7 w-[520px] items-center justify-center px-6 py-0 rounded-lg bg-slate-50 bg-opacity-10 rotate-[-0.26570502717309432rad] shadow-[0px_4px_4px_rgba(0,0,0,0.25)]">
            <div className="flex items-center self-stretch my-auto rotate-[-0.01rad]">
              <ZapFastIcon width={120} height={120} />
              <span className="text-[#24ABE2] italic font-[800] text-[98px]">
                PRIME
              </span>
            </div>
          </div>

          <button
            onClick={() => {
              setBannerExpiry("PRIME_BANNER_HIDDEN_UNTIL");
              setIsPrimeBannerHidden(true);
            }}
            className="h-[26px] w-[26px] rounded-full flex justify-center z-20 items-center absolute right-3 top-3 border border-[#FFFFFF80]"
          >
            <XIcon className="stroke-[#FFFFFF80] hover:stroke-[#E1FF00]" />
          </button>
        </div> */}
                {/* Prime Banner ends */}

                {/* PR Banner starts */}
                <div
                    className={clsx(
                        "w-full bg-[#162145] text-white rounded-md mt-[25px] flex items-center overflow-hidden relative",
                        {
                            hidden: isPrBannerHidden || tab !== "PR",
                        }
                    )}
                >
                    <div className="min-w-[520px] space-y-[20px] px-[20px] py-[20px]">
                        <div>
                            <div className="text-[24px] whitespace-nowrap">
                                <span className="text-[#E1FF00] font-bold">{t("ExNew:")} </span>
                                <span className="font-normal">
                                    {t("Publish PR & Advertorials!")}
                                </span>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2 max-w-[600px]">
                            <div className="h-[28px] flex gap-1 items-center justify-center bg-[#FFFFFF1A] max-w-fit px-2 rounded-2xl">
                                <CheckCircleIcon className="w-4 stroke-[#E1FF00]" />
                                <span className="text-[12px]">
                                    {t("Top placement on renowned media sites")}
                                </span>
                            </div>
                            <div className="h-[28px] flex gap-1 items-center justify-center bg-[#FFFFFF1A] max-w-fit px-2 rounded-2xl">
                                <CheckCircleIcon className="w-4 stroke-[#E1FF00]" />
                                <span className="text-[12px]">
                                    {t("Build brand awareness and trust")}
                                </span>
                            </div>
                            <div className="h-[28px] flex gap-1 items-center justify-center bg-[#FFFFFF1A] max-w-fit px-2 rounded-2xl">
                                <CheckCircleIcon className="w-4 stroke-[#E1FF00]" />
                                <span className="text-[12px]">
                                    {t("Strengthen your market position")}
                                </span>
                            </div>
                        </div>
                        <div>
                            <StyledButton
                                onClick={handlePrBannerActionClick}
                                className="h-[38px] w-[168px] whitespace-nowrap px-[18px] rounded-md text-[#475467] text-16 font-semibold bg-[#E1FF00] border border-[#E1FF00]"
                            >
                                {t("Discover now!")}
                            </StyledButton>
                        </div>
                    </div>

                    <div className="flex absolute left-[900px] gap-7 w-[320px] items-center justify-center px-6 py-5 rounded-lg bg-slate-50 bg-opacity-10 rotate-[-0.49570502717309432rad] shadow-[0px_4px_4px_rgba(0,0,0,0.25)]">
                        <div className="flex gap-9 items-center self-stretch my-auto min-w-[240px] max-md:max-w-full">
                            <svg
                                width={256}
                                height={146}
                                viewBox="0 0 282 196"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                                className="rotate-[0.39570502717309432rad]"
                            >
                                <path
                                    d="M153.441 128.757C168.813 125.585 176.499 99.8698 170.607 71.3214C164.715 42.7729 147.477 22.2017 132.105 25.3743M153.441 128.757C138.069 131.93 120.831 111.359 114.939 82.8102C109.047 54.2618 116.732 28.5468 132.105 25.3743M153.441 128.757L45.7129 131.308C38.0601 131.489 34.2338 131.58 30.9494 130.73C24.2678 129.002 18.6326 124.521 15.4441 118.401C13.8767 115.392 13.1031 111.643 11.5559 104.147C10.0087 96.6498 9.23508 92.9013 9.48322 89.518C9.98806 82.635 13.3887 76.2892 18.8404 72.0571C21.5201 69.9769 25.0697 68.5452 32.1688 65.6819L132.105 25.3743M42.7992 135.009L54.9813 178.213C56.1382 182.316 56.7166 184.367 57.9482 185.758C59.0325 186.983 60.4614 187.852 62.0478 188.251C63.8496 188.704 65.937 188.273 70.1119 187.411L84.2866 184.486C89.0593 183.501 91.4456 183.008 93.0154 181.692C94.3948 180.535 95.3507 178.953 95.733 177.194C96.168 175.192 95.4939 172.851 94.1458 168.168L83.3826 130.779"
                                    stroke="#D5D7DD"
                                    strokeWidth={10}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                                <path
                                    d="M187.587 40.9082C196.331 46.66 202.431 55.6496 204.546 65.8993C206.662 76.149 204.619 86.8192 198.867 95.5627M204.455 15.2671C219.999 25.4926 230.844 41.4741 234.605 59.6958C238.365 77.9175 234.734 96.8868 224.508 112.431"
                                    stroke="#E1FF00"
                                    strokeWidth={10}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </div>
                    </div>

                    <button
                        onClick={() => {
                            setBannerExpiry("PR_BANNER_HIDDEN_UNTIL");
                            setIsPrBannerHidden(true);
                        }}
                        className="h-[26px] w-[26px] rounded-full flex justify-center z-20 items-center absolute right-3 top-3 border border-[#FFFFFF80]"
                    >
                        <XIcon className="stroke-[#FFFFFF80] hover:stroke-[#E1FF00]" />
                    </button>
                </div>
                {/* PR Banner ends */}

                <div ref={tableRef}>
                    <Tabs activeKey={tab} tabBarStyle={{ display: "none" }}>
                        <Tabs.TabPane key="ALL">
                            <ProductsTable section="ALL" />
                        </Tabs.TabPane>
                        <Tabs.TabPane key="PRIME">
                            <ProductsTable section="PRIME" />
                        </Tabs.TabPane>
                        <Tabs.TabPane key="DEALS">
                            <ProductsTable section="DEALS" />
                        </Tabs.TabPane>
                        <Tabs.TabPane key="NEW">
                            <ProductsTable section="NEW" />
                        </Tabs.TabPane>
                        <Tabs.TabPane key="EXPLICIT">
                            <ProductsTable section="EXPLICIT" />
                        </Tabs.TabPane>
                        <Tabs.TabPane key="NOFOLLOW">
                            <ProductsTable section="NOFOLLOW" />
                        </Tabs.TabPane>
                    </Tabs>
                </div>

                {/* Domain Request Banner starts */}
                <div
                    className={clsx(
                        "w-full bg-[#162145] text-white rounded-md mt-[25px] flex items-center overflow-hidden relative",
                        {
                            hidden: isDomainBannerHidden,
                        }
                    )}
                >
                    <div className="min-w-[520px] space-y-[20px] px-[20px] py-[20px]">
                        <div>
                            <div className="text-[24px] whitespace-nowrap">
                                <span className="text-[#E1FF00] font-bold">
                                    {t("Can't find a match?")}{" "}
                                </span>
                                <span className="font-normal">
                                    {t("Request tailored media for your needs!")}
                                </span>
                            </div>
                        </div>
                        <div className="text-[14px] w-[612px] font-[400]">
                            <p>
                                {t(
                                    "Portfolio_Line"
                                )}
                            </p>
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <div className="font-bold text-sm leading-[20px]">
                                {t("Desired site")}
                            </div>
                            <div className="flex gap-1.5">
                                <StyledInput
                                    placeholder="Domain URL"
                                    className="!h-[38px] w-[340px] !rounded-[4px] !border-none !outline-none"
                                    value={requestDomain}
                                    onChange={(e) => setRequestDomain(e.target.value)}
                                />
                                <StyledSendButton
                                    onClick={handleDomainRequest}
                                    loading={requestDomainLoading}
                                    className="h-[38px] w-[130px] whitespace-nowrap !rounded-[4px] text-[#0B0B17] text-16 font-semibold bg-[#E1FF00] border border-[#E1FF00]"
                                >
                                    {t("Request now!")}
                                </StyledSendButton>
                            </div>
                        </div>
                    </div>

                    <div className="flex absolute left-[1040px] w-[230px] h-[230px] items-center justify-center px-6 py-0 rounded-lg bg-slate-50 bg-opacity-10 rotate-[0.26570502717309432rad] shadow-[0px_4px_4px_rgba(0,0,0,0.25)]">
                        <div className="flex items-center self-stretch my-auto rotate-[-0.01rad]">
                            <svg
                                width="202"
                                height="202"
                                viewBox="0 0 202 202"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                                className="rotate-[-0.2rad]"
                            >
                                <path
                                    d="M83.5486 93.408L116.017 102.838"
                                    stroke="#E1FF00"
                                    stroke-width="10"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                />
                                <path
                                    d="M95.0685 114.357L104.499 81.8887"
                                    stroke="#E1FF00"
                                    stroke-width="10"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                />
                                <path
                                    d="M80.9425 158.137C115.013 168.033 150.655 148.435 160.551 114.364C170.446 80.2935 150.848 44.6518 116.778 34.7562C82.7068 24.8606 47.065 44.4585 37.1694 78.5293C27.2738 112.6 46.8717 148.242 80.9425 158.137Z"
                                    stroke="#D5D7DD"
                                    stroke-width="10"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                />
                                <path
                                    d="M147.241 184.435L138.026 167.675"
                                    stroke="#D5D7DD"
                                    stroke-width="10"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                />
                            </svg>
                        </div>
                    </div>

                    <button
                        onClick={() => {
                            setBannerExpiry("DOMAIN_REQUEST_BANNER_HIDDEN_UNTIL");
                            setIsDomainBannerHidden(true);
                        }}
                        className="h-[26px] w-[26px] rounded-full flex justify-center z-20 items-center absolute right-3 top-3 border border-[#FFFFFF80]"
                    >
                        <XIcon className="stroke-[#FFFFFF80] hover:stroke-[#E1FF00]" />
                    </button>
                </div>
                {/* Domain Request Banner ends */}
            </ConfigProvider>
        </div>
    );
}

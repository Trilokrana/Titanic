"use client";

import Button from "@/components/Customized/Button";
import {
  AhrefIcon3,
  CalendarIcon2,
  CheckIcon2,
  InfoCircleIcon2,
  MozIcon3,
  OpenAIIcon,
  PlusCircleIcon,
} from "@/components/Icons";
import { LinkOutlined, QuestionCircleOutlined } from "@ant-design/icons";
import {
  CheckCircleIcon,
  ChevronRightIcon,
  MinusCircleIcon,
  MinusIcon,
  PlayCircleIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";
import Image from "next/image";
import React, { useEffect, useState, useMemo } from "react";
import styled, { createGlobalStyle } from "styled-components";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import CountUp from "react-countup";
import {
  Badge,
  ConfigProvider,
  message,
  Popover,
  Slider,
  Spin,
  Switch,
} from "antd";
import clsx from "clsx";
import {
  LinkPackageFaqs,
  LinkPackageFeatures,
  LinkPackageHeaders,
  LinkPackageHowItWorks,
} from "@/data/link-packages";
import Modal from "@/components/Customized/Modal";
import NeedHelpPopoverContent from "@/components/Others/NeedHelpPopoverContent";
import Show from "@/components/Others/Show";
import Axios from "@/utils/axios";
import { useShared } from "@/context/SharedContext";
import { OT_PRODUCT } from "@/types/ot-products";
import { formatNumber } from "@/utils/functions";
import Link from "next/link";
import { useRouter } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import {
  BrandMentionsFAQs,
  BrandMentionsFeatures,
  BrandMentionsHeaders,
  BrandMentionsHowItWorks,
} from "@/data/brand-mentions";

const StyledSliderContainer = styled.div`
  .ant-slider-mark-text {
    white-space: nowrap;
    color: #2b456b;
  }

  .ant-slider-mark {
    margin-top: 12px;
  }
`;

interface IStyledAnsProps {
  showMore: any;
  index: number;
}

const StyledAns = styled.div<IStyledAnsProps>`
  height: ${(props) => (props.showMore === props.index ? "auto" : "0px")};
  transition:
    opacity 0.5s ease,
    visibility 0.5s linear;
  opacity: ${(props) => (props.showMore === props.index ? 1 : 0)};
`;

// Global style to target the Ant Design popover overlay which is rendered outside
// the React tree. We add a custom overlay class to the Popover and style its
// inner container to get larger rounded corners via styled-components.
const PopoverGlobalStyles = createGlobalStyle`
  .help-popover-rounded .ant-popover-inner {
    border-radius: 20px !important;
  }
  .help-popover-rounded .ant-popover-inner-content {
    border-radius: 20px !important;
  }
  .ant-popover {
    border-radius: 20px !important;
  }
`;

const DRScoreCard = () => {
  const value = 77; // DR value
  const total = 100;
  const data = [
    { name: "Score", value },
    { name: "Remaining", value: total - value },
  ];

  const COLORS = ["#3E4FEA", "#E9EAEB"]; // blue + light gray

  return (
    <div className="w-[150px] h-[150px] bg-white rounded-xl shadow-lg flex flex-col items-center justify-center relative">
      <PieChart width={138} height={138}>
        <Pie
          data={data}
          innerRadius={54}
          outerRadius={66}
          startAngle={90}
          endAngle={-280}
          dataKey="value"
          stroke="none"
          animationDuration={2000} // slower animation (2s)
          animationEasing="ease-in-out"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index]} />
          ))}
        </Pie>
      </PieChart>

      {/* Center Text */}
      <div className="absolute flex flex-col items-center">
        <div className="text-[#2B456B] text-sm leading-[16px] font-medium mr-3 mt-3">
          DR
        </div>
        <div className="flex gap-1 items-end mt-1 ml-3">
          <div className="text-[30px] font-medium text-[#2B456B] leading-[20px]">
            {value}
          </div>
          <div className="flex items-center border-[#D5D7DA] border space-x-[2px] text-[10px] bg-green-50 px-[2px] h-[16px] rounded-[4px]">
            <span className="text-green-500 ">↑</span>
            <span className="">+23</span>
          </div>
        </div>

        <div className="mt-2 text-[#2B456B] text-[10px]">
          <span>AR 108,699</span>
        </div>
        <div className="text-green-500 text-[10px]">▲ 777,973</div>
      </div>
    </div>
  );
};

const TrafficCard = () => {
  const data = [
    { value: 20 },
    { value: 30 },
    { value: 28 },
    { value: 45 },
    { value: 52 },
    { value: 40 },
    { value: 50 },
    { value: 78 },
    { value: 48 },
    { value: 52 },
    { value: 73 },
    { value: 95 },
  ];
  return (
    <div className="w-[340px] h-[160px] bg-white rounded-[10px] shadow-2xl p-4 flex flex-col justify-between relative overflow-hidden">
      {/* Title */}

      <div className="flex gap-2 items-center">
        <div className="text-[#2B456B] text-sm font-medium">Brand Mentions</div>
        <Image
          src={`/assets/svg/community-mentions-banner-icons.svg`}
          alt="Community Mentions"
          width={100}
          height={100}
        />
      </div>

      {/* Animated Value */}
      <div className="text-[24px] font-medium text-[#2B456B]">
        <CountUp end={2.7} decimals={1} duration={3} /> K
      </div>

      {/* Growth Indicator */}
      <div className="flex items-center text-xs text-[#067647]">
        <span className="mr-1 font-semibold">↑</span>
        +<CountUp end={174} decimals={1} duration={3} />%
        <span className="text-[#2B456B] ml-1">vs last mth</span>
      </div>

      {/* Chart */}
      <div className="absolute right-0 -bottom-4 w-[55%] h-[100%] pointer-events-none">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="greenGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22C55E" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#22C55E" stopOpacity={0} />
              </linearGradient>
            </defs>

            <Area
              type="monotone"
              dataKey="value"
              stroke="#22C55E"
              strokeWidth={2}
              fill="url(#greenGradient)"
              dot={false}
              isAnimationActive={true}
              animationDuration={2000} // slower animation (2s)
              animationEasing="ease-in-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const BrandMentions = () => {
  const router = useRouter();
  const t = useTranslations("BrandMentions");
  const lang = useLocale();
  const { customer, cart, updateCart } = useShared();
  const [linktype, setLinktype] = React.useState("Regular");
  const [linkauthority, setLinkauthority] = React.useState("25+ DR");
  const [value, setValue] = useState(12);
  const [showMore, setShowMore] = useState<any>(null);
  const [videoPopup, setVideoPopup] = useState(false);
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const toggleShowMore = (index: any) => {
    if (showMore === index) {
      setShowMore(null);
    } else {
      setShowMore(index);
    }
  };

  const scrollToProducts = () => {
    const productsSection = document.getElementById("products-section");
    if (productsSection) {
      productsSection.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  };

  const fetchPackages = async () => {
    try {
      setLoading(true);
      const { data } = await Axios.post("/api/v2/others/get-ot-product", {
        TYPE: "BRAND_MENTIONS",
      });
      setData(data);
    } catch (error) {
      message.error("Failed to fetch link packages.");
    } finally {
      setLoading(false);
    }
  };

  const getSavedAmount = (basePrice: number, links: number, price: number) => {
    return Math.round((links * basePrice) / 2 - price);
  };

  const getPackages = (
    type = "BASE",
    linktype: string,
    linkauthority: string
  ) => {
    let tail = "";
    let startPrice = 449;

    if (linktype === "Regular" && linkauthority === "25+ DR") {
      tail = "_REGULAR_DR_25";
      startPrice = data?.find((pkg) =>
        pkg.NAME.includes("_REGULAR_DR_25")
      )?.PRICE;
    } else if (linktype === "Regular" && linkauthority === "40+ DR") {
      tail = "_REGULAR_DR_40";
      startPrice = data?.find((pkg) =>
        pkg.NAME.includes("_REGULAR_DR_40")
      )?.PRICE;
    } else if (linktype === "Explicit" && linkauthority === "25+ DR") {
      tail = "_EXPLICIT_DR_25";
      startPrice = data?.find((pkg) =>
        pkg.NAME.includes("_EXPLICIT_DR_25")
      )?.PRICE;
    } else if (linktype === "Explicit" && linkauthority === "40+ DR") {
      tail = "_EXPLICIT_DR_40";
      startPrice = data?.find((pkg) =>
        pkg.NAME.includes("_EXPLICIT_DR_40")
      )?.PRICE;
    }

    const packages = data
      ?.filter(
        (pkg) =>
          pkg.NAME.includes(tail) &&
          (type === "BASE"
            ? !pkg.NAME.includes("ENTERPRISE")
            : pkg.NAME.includes("ENTERPRISE"))
      )
      ?.map((pkg, index) => {
        console.log(
          "saved",
          getSavedAmount(startPrice, pkg.ITEMS_COUNT, pkg.PRICE)
        );
        return {
          ...pkg,
          NAME: pkg.NAME.replace(tail, ""),
          SAVED: getSavedAmount(startPrice, pkg.ITEMS_COUNT, pkg.PRICE),
        };
      });

    return packages;
  };

  // Cart & Checkout ------------------------------------------------------
  const handleProductAdd = (ot_product_id: string) => {
    updateCart("ADD", [{ OT_PRODUCT_ID: ot_product_id }]);
  };

  const handleProductRemove = (ot_product_id: string) => {
    updateCart("REMOVE", [{ OT_PRODUCT_ID: ot_product_id }]);
  };

  const isInCart = (pkg: OT_PRODUCT) => {
    return cart.ITEMS?.some((i) => i.OT_PRODUCT_ID === pkg?.ID);
  };

  const handleBuyNow = async (pkg: OT_PRODUCT) => {
    if (!isInCart(pkg)) {
      handleProductAdd(pkg?.ID);
      console.log("Added to cart:", pkg?.ID);
    }
    setTimeout(() => {
      router.push("/cart");
    }, 1000);
  };

  // ----------------------------------------------------------------------

  useEffect(() => {
    fetchPackages();
  }, []);

  const basePackages = getPackages("BASE", linktype, linkauthority);
  const enterprisePackages = getPackages("ENTERPRISE", linktype, linkauthority);

  // Memoized selected enterprise package to avoid repetitive find operations
  const selectedEnterprisePackage = useMemo(() => {
    return enterprisePackages?.find((pkg) => pkg.ITEMS_COUNT === value);
  }, [enterprisePackages, value]);

  if (loading) {
    return (
      <div className="w-full h-[90vh] flex items-center justify-center">
        <Spin />
      </div>
    );
  }

  return (
    <div
      className="min-h-screen rounded-lg"
      style={{
        background:
          "radial-gradient(47.4% 30.4% at 50% 30%, rgba(62, 79, 234, 0.12) 50.22%, rgba(62, 79, 234, 0) 75.96%)",
      }}
    >
      <div className="px-8 py-12">
        <PopoverGlobalStyles />
        <div className="grid grid-cols-2 gap-4">
          {/* Heading content */}
          <div className="space-y-[24px]">
            <div className="rounded-[20px] h-[38px] bg-[#F5F8FA] max-w-fit px-[22px] py-[7px] font-medium text-[#2B456B] text-[14px] leading-[24px]">
              {t("BRAND_MENTIONS_TITLE")}
            </div>
            <div className="space-y-[24px]">
              <h1 className="text-[#2B456B] font-medium text-[36px] leading-[120%]">
                {t("HERO_TITLE_1")}
                <br />
                {t("HERO_TITLE_2")}
              </h1>
              <div>
                <ul className="space-y-2">
                  {BrandMentionsHeaders.map((item, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckIcon2 className="w-[18px] stroke-[#3E4FEA]" />
                      <span className="text-[16px] leading-[24px] text-[#2B456B] -mt-[2px]">
                        {typeof item === "string" ? (
                          t(item)
                        ) : (
                          <>
                            {t(item.text)} <br /> {t(item.breakText)}
                          </>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex gap-2">
                <div>
                  <InfoCircleIcon2 className="w-[20px] h-[20px]" />
                </div>

                <div className="flex flex-col gap-1">
                  <div className="text-12 font-normal max-w-[500px]">
                    {t("LINKPACKAGES_INFO_1")}
                  </div>

                  <div className="text-12 font-normal max-w-[500px]">
                    {t("LINKPACKAGES_INFO_2")}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button
                $color="#3E4FEA"
                className="!text-white font-medium border-none py-[12px] px-[16px] text-[14px] !rounded-[42px] h-[48px] !shadow-none"
                onClick={scrollToProducts}
              >
                {t("Configure now!")}
              </Button>
              {/* <Button
                $color="#FFFFFF"
                onClick={() => setVideoPopup(true)}
                className="border-[1.2px] border-[#3E4FEA] py-[12px] px-[16px] text-[14px] !rounded-[42px] h-[48px] !shadow-none"
              >
                <span className="font-medium"> {t("Watch video")}</span>
                <PlayCircleIcon className="w-[16px] -mr-1 -mt-[1px]" />
              </Button> */}
            </div>
          </div>

          {/* Banner Image */}
          <div className="relative">
            <div className="absolute left-[0px] top-[0px] z-[1] shadow-2xl rounded-b-[10px] w-[372px]">
              <div className="flex gap-1 bg-white items-center px-4 border-[#E9EAEB] border-[1.5px] h-[40px] rounded-t-[10px]">
                <div className="h-[10px] w-[10px] rounded-full bg-[#D9D9D9]"></div>
                <div className="h-[10px] w-[10px] rounded-full bg-[#D9D9D9]"></div>
                <div className="h-[10px] w-[10px] rounded-full bg-[#D9D9D9]"></div>
              </div>
              <Image
                src={`/assets/png/brand-mention_1-min.png`}
                alt="Description of image"
                width={400}
                height={300}
                className="border border-[#E9EAEB] rounded-b-[10px] object-cover w-full"
              />
            </div>

            <div className="absolute left-[104px] top-[215px] z-[3] shadow-2xl rounded-b-[10px] w-[340px]">
              <div className="flex gap-1 bg-white items-center px-4 border-[#E9EAEB] border-[1.5px] h-[40px] rounded-t-[10px]">
                <div className="h-[10px] w-[10px] rounded-full bg-[#D9D9D9]"></div>
                <div className="h-[10px] w-[10px] rounded-full bg-[#D9D9D9]"></div>
                <div className="h-[10px] w-[10px] rounded-full bg-[#D9D9D9]"></div>
              </div>
              <Image
                src={`/assets/png/brand-mention-2-min.png`}
                alt="Description of image"
                width={400}
                height={300}
                className="border border-[#E9EAEB] rounded-b-[10px] object-cover w-full"
              />
            </div>

            <div className="absolute left-[280px] top-[82px] z-[2] shadow-2xl rounded-b-[10px] w-[340px]">
              <div className="flex gap-1 bg-white items-center px-4 border-[#E9EAEB] border-[1.5px] h-[40px] rounded-t-[10px]">
                <div className="h-[10px] w-[10px] rounded-full bg-[#D9D9D9]"></div>
                <div className="h-[10px] w-[10px] rounded-full bg-[#D9D9D9]"></div>
                <div className="h-[10px] w-[10px] rounded-full bg-[#D9D9D9]"></div>
              </div>
              <div className="bg-white rounded-b-[10px] pt-[15px] pb-[25px] border-[#E9EAEB] border-[1.5px]">
                <Image
                  src={`/assets/png/brand-mention-3-min.png`}
                  alt="Description of image"
                  width={400}
                  height={300}
                  className="rounded-b-[10px] object-cover w-full"
                />
              </div>
            </div>

            <div className="absolute right-[0px] top-[340px] z-[4]">
              <TrafficCard />
            </div>

            <Image
              src={`/assets/svg/community-mentions-right-arrow.svg`}
              alt="Description of image"
              width={400}
              height={300}
              className="z-[5] absolute left-[250px] top-[76px] w-[80px]"
            />

            <Image
              src={`/assets/svg/community-mentions-left-arrow.svg`}
              alt="Description of image"
              width={400}
              height={300}
              className="z-[5] absolute left-[242px] top-[186px] w-[60px]"
            />
          </div>
        </div>

        <div className="flex justify-center mt-[122px] pt-[36px] pb-[12px] gap-4 relative">
          {/* Link Type */}
          <div className="bg-[#FFFFFF] h-[60px] rounded-[170px] flex items-center gap-2 px-4 font-medium text-[16px] text-[#475467]">
            <span>{t("Select link type")}</span>
            <span
              className={clsx({
                "text-[#3E4FEA]": linktype === "Regular",
                "text-[#98A2B3]": linktype === "Explicit",
              })}
            >
              Regular
            </span>
            <Switch
              size="small"
              onChange={(value) => setLinktype(value ? "Explicit" : "Regular")}
              className="bg-[#3E4FEA]"
              value={linktype === "Explicit"}
            />
            <span
              className={clsx({
                "text-[#98A2B3]": linktype === "Regular",
                "text-[#3E4FEA]": linktype === "Explicit",
              })}
            >
              {t("Explicit")}
            </span>
          </div>

          {/* Link authority */}
          <div className="bg-[#FFFFFF] h-[60px] rounded-[170px] flex items-center gap-2 px-4 font-medium text-[16px] text-[#475467]">
            <span>{t("Choose link authority")}</span>
            <span
              className={clsx({
                "text-[#3E4FEA]": linkauthority === "25+ DR",
                "text-[#98A2B3]": linkauthority === "40+ DR",
              })}
            >
              25+ DR
            </span>
            <Switch
              size="small"
              onChange={(value) =>
                setLinkauthority(value ? "40+ DR" : "25+ DR")
              }
              className="bg-[#3E4FEA]"
              value={linkauthority === "40+ DR"}
            />
            <span
              className={clsx({
                "text-[#98A2B3]": linkauthority === "25+ DR",
                "text-[#3E4FEA]": linkauthority === "40+ DR",
              })}
            >
              40+ DR
            </span>
          </div>

          {/* <Link
            href={`https://www.nr-kurier.de/artikel/147927-so-steigern-werbeartikel-die-bekanntheit-ihrer-marke`}
            target="_blank"
          >
            <Button
              icon={<LinkOutlined />}
              className="right-[100px] absolute bg-[#FFFFFF] h-[60px] !rounded-[170px] px-4 font-medium text-[16px] text-[#475467]"
            >
              <span>{t("Example")}</span>
            </Button>
          </Link> */}

          {/* Help */}
          <Popover
            content={<NeedHelpPopoverContent />}
            title={null}
            placement="bottomRight"
            overlayClassName="help-popover-rounded"
          >
            <Button
              icon={<QuestionCircleOutlined />}
              className="right-0 absolute bg-[#FFFFFF] h-[60px] !rounded-[170px] px-4 font-medium text-[16px] text-[#475467]"
            >
              <span>{t("Help")}</span>
            </Button>
          </Popover>
        </div>

        {/* Products */}
        <div
          id="products-section"
          className="flex justify-between mt-[32px] gap-8"
        >
          {basePackages?.map((pkg, index) => {
            const cardContent = (
              <div
                className={clsx("bg-white p-8 rounded-[20px] w-full", {
                  "border-2 border-[#3E4FEA]": index === 1,
                })}
              >
                <div className="text-center">
                  <h2 className="text-[38px] text-[#2B456B] font-medium">
                    {pkg.NAME}
                  </h2>
                  <p className="text-[#2B456B] font-medium">
                    <span>{pkg.ITEMS_COUNT} Mentions</span>
                    <Show IF={linktype === "Explicit"}>
                      <span> ({t("Explicit")})</span>
                    </Show>
                  </p>
                </div>
                <div className="mt-8 space-y-2">
                  <div className="mt-3 flex flex-col gap-3">
                    {[
                      "incl. content creation (optimized for Google & AI)",
                      "Topic-relevant articles, listicles & reviews",
                      "Target page and brand freely selectable",
                      "Contextual mention",
                    ].map((info, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        <CheckIcon2
                          stroke="#3E4FEA"
                          className="h-[18px] w-[18px] mt-[2px]"
                        />
                        <span className="text-[14px] text-content">
                          {t(info)}
                        </span>
                      </div>
                    ))}
                    <div className="flex items-center gap-3">
                      <AhrefIcon3 className="h-[14px] w-[16px]" />
                      <span className="text-[13px] text-content">
                        <Show IF={linkauthority === "40+ DR"}>
                          {t("Ø 5000+ Traffic")}
                        </Show>
                        <Show IF={linkauthority === "25+ DR"}>
                          {t("Ø 1000+ Traffic")}
                        </Show>
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <AhrefIcon3 className="h-[14px] w-[16px]" />
                      <span className="text-[13px] text-content">
                        <Show IF={linkauthority === "25+ DR"}>
                          <span>25+ </span>
                        </Show>
                        <Show IF={linkauthority === "40+ DR"}>
                          <span>40+ </span>
                        </Show>
                        {t("Domain Rating (ahrefs.com)")}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <MozIcon3 className="h-[14px] w-[16px]" />
                      <span className="text-[13px] text-content">
                        <Show IF={linkauthority === "25+ DR"}>
                          <span>25+ </span>
                        </Show>
                        <Show IF={linkauthority === "40+ DR"}>
                          <span>40+ </span>
                        </Show>
                        {t("Domain Authority (moz.com)")}
                      </span>
                    </div>
                    <div className="flex items-center gap-[10px]">
                      <OpenAIIcon className="w-[20px] -ml-0.5 mb-[1px]" />
                      <div className="text-[13px] text-content flex gap-2">
                        {t("Influences")}
                        <Image
                          src={"/assets/svg/brand-mentions-logo-group.svg"}
                          alt="Brand Mentions Logo Group"
                          width={78}
                          height={15}
                        />
                        {t("and other AIs")}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-8">
                  <div className=" text-center text-[#2B456B] font-semibold text-[14px]">
                    {t("Placements in")}
                  </div>
                  <div className="mt-[10px] flex justify-center gap-4">
                    {["magazines", "blogs", "news outlets"].map((text, idx) => (
                      <div
                        key={idx}
                        className="bg-[#F6F8FA] px-[16px] py-[6px] rounded-[100px] flex flex-col items-center"
                      >
                        <span className="text-[13px] font-medium text-[#2B456B]">
                          {t(text)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-8 py-[24px] rounded-[6px] bg-[#F5F8FA] relative">
                  <div className="text-center text-[#2B456B] font-medium text-[36px] mt-4">
                    {pkg.PRICE},- €
                  </div>
                  <div className="text-center text-sm leading-[16px] font-[300]">
                    {t("One-time link building,")} <br />{" "}
                    {t("no long-term contract.")}
                  </div>
                  <div className="mt-6 px-[24px] flex flex-col justify-center gap-3">
                    <Button
                      $color="#3E4FEA"
                      type="primary"
                      block
                      className="text-white h-[48px] !rounded-full font-medium"
                      onClick={() => handleBuyNow(pkg)}
                    >
                      {t("Buy now!")}
                    </Button>
                    <Button
                      $color="#FFFFFF"
                      type="primary"
                      block
                      className={clsx(
                        "h-[48px] !rounded-full !text-[#2B456B] font-medium",
                        {
                          "!bg-[#FFFFFF] !cursor-default": isInCart(pkg),
                        }
                      )}
                      onClick={() => {
                        if (isInCart(pkg)) return;
                        handleProductAdd(pkg.ID);
                      }}
                    >
                      {isInCart(pkg) ? (
                        <div className="flex items-center justify-center">
                          <Button
                            type="text"
                            onClick={() => handleProductRemove(pkg.ID)}
                            className="flex items-center justify-center"
                          >
                            <MinusIcon className="h-5 w-5" />
                          </Button>
                          <span
                            style={{
                              margin: "0 8px",
                              minWidth: "2rem",
                              textAlign: "center",
                            }}
                          >
                            {
                              cart.ITEMS?.filter(
                                (i) => i.OT_PRODUCT_ID == pkg.ID
                              )?.length
                            }
                          </span>
                          <Button
                            type="text"
                            onClick={() => handleProductAdd(pkg.ID)}
                            className="flex items-center justify-center"
                          >
                            <PlusIcon className="h-5 w-5" />
                          </Button>
                        </div>
                      ) : (
                        <>{t("Add to Cart")}</>
                      )}
                    </Button>
                    <div className="text-center flex gap-1 justify-center items-center text-[13px] text-[#2B456B]">
                      <CalendarIcon2 />
                      <span>{t("In just 14 days")}</span>
                    </div>
                  </div>
                  <Show IF={pkg.SAVED > 0}>
                    <div className="absolute top-4 right-4 bg-[#2B456B] text-white px-4 py-[4px] rounded-full text-xs font-medium">
                      <span className="text-[#27ff2d]">SAVE {pkg.SAVED} €</span>
                    </div>
                  </Show>
                </div>
              </div>
            );

            return (
              <div key={index} className="flex-1">
                {index === 1 ? (
                  <Badge.Ribbon text="Bestseller">{cardContent}</Badge.Ribbon>
                ) : (
                  cardContent
                )}
              </div>
            );
          })}
        </div>

        {/* Enterprise */}
        <div className="grid grid-cols-3 gap-8 mt-[88px]">
          <div className="col-span-2 bg-white p-8 rounded-[20px] w-full">
            <div className="text-[36px] text-center font-medium leading-[44px]">
              Enterprise
              <Show IF={linktype === "Explicit"}>
                <span> ({t("Explicit")})</span>
              </Show>
            </div>
            <div className="text-center text-[16px] text-medium">
              {t("Choose Mentions")}
            </div>

            <div className="flex mt-8 gap-4">
              <div className="flex-1">
                {/* Link Type */}
                <div className="bg-[#F6F8FA] px-6 max-w-min h-[60px] rounded-[170px] flex items-center gap-2 font-medium text-[16px] text-[#475467]">
                  <span className="whitespace-nowrap">
                    {t("Select link type")}
                  </span>
                  <span
                    className={clsx("whitespace-nowrap", {
                      "text-[#3E4FEA]": linktype === "Regular",
                      "text-[#98A2B3]": linktype === "Explicit",
                    })}
                  >
                    Regular
                  </span>
                  <Switch
                    size="small"
                    onChange={(value) =>
                      setLinktype(value ? "Explicit" : "Regular")
                    }
                    className="bg-[#3E4FEA]"
                    value={linktype === "Explicit"}
                  />
                  <span
                    className={clsx("whitespace-nowrap", {
                      "text-[#98A2B3]": linktype === "Regular",
                      "text-[#3E4FEA]": linktype === "Explicit",
                    })}
                  >
                    {t("Explicit")}
                  </span>
                </div>
                <div className="mt-8 pl-[22px] space-y-2">
                  <div className="mt-3 flex flex-col gap-3">
                    {[
                      "CHECKLIST_CONTENT_CREATION",
                      "Contextual mention",
                      "Topic-relevant articles, listicles & reviews",
                      "Target page and brand freely selectable",
                    ].map((info, index) => (
                      <div className="flex items-start gap-3">
                        <CheckIcon2
                          stroke="#3E4FEA"
                          className="h-[18px] w-[18px] mt-[2px]"
                        />
                        <span className="text-[14px] text-content">
                          {t(info)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex-1">
                {/* Link authority */}
                <div className="bg-[#F6F8FA] max-w-min px-6 h-[60px] rounded-[170px] flex items-center gap-2 font-medium text-[16px] text-[#475467]">
                  <span className="whitespace-nowrap">
                    {t("Choose link authority")}
                  </span>
                  <span
                    className={clsx("whitespace-nowrap", {
                      "text-[#3E4FEA]": linkauthority === "25+ DR",
                      "text-[#98A2B3]": linkauthority === "40+ DR",
                    })}
                  >
                    25+ DR
                  </span>
                  <Switch
                    size="small"
                    onChange={(value) =>
                      setLinkauthority(value ? "40+ DR" : "25+ DR")
                    }
                    className="bg-[#3E4FEA]"
                    value={linkauthority === "40+ DR"}
                  />
                  <span
                    className={clsx("whitespace-nowrap", {
                      "text-[#98A2B3]": linkauthority === "25+ DR",
                      "text-[#3E4FEA]": linkauthority === "40+ DR",
                    })}
                  >
                    40+ DR
                  </span>
                </div>
                <div className="mt-8 pl-[22px] space-y-2">
                  <div className="mt-3 flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <AhrefIcon3 className="h-[14px] w-[16px]" />
                      <span className="text-[13px] text-content">
                        <Show IF={linkauthority === "40+ DR"}>
                          {t("Ø 5000+ Traffic")}
                        </Show>
                        <Show IF={linkauthority === "25+ DR"}>
                          {t("Ø 1000+ Traffic")}
                        </Show>
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <AhrefIcon3 className="h-[14px] w-[16px]" />
                      <span className="text-[13px] text-content">
                        <Show IF={linkauthority === "25+ DR"}>
                          <span>25+ </span>
                        </Show>
                        <Show IF={linkauthority === "40+ DR"}>
                          <span>40+ </span>
                        </Show>
                        {t("Domain Rating (ahrefs.com)")}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <MozIcon3 className="h-[14px] w-[16px]" />
                      <span className="text-[13px] text-content">
                        <span className="text-[13px] text-content">
                          <Show IF={linkauthority === "25+ DR"}>
                            <span>25+ </span>
                          </Show>
                          <Show IF={linkauthority === "40+ DR"}>
                            <span>40+ </span>
                          </Show>
                          {t("Domain Authority (moz.com)")}
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center gap-[10px]">
                      <OpenAIIcon className="w-[20px] -ml-0.5" />
                      <div className="text-[13px] text-content flex gap-2">
                        {t("Influences")}
                        <Image
                          src={"/assets/svg/brand-mentions-logo-group.svg"}
                          alt="Brand Mentions Logo Group"
                          width={78}
                          height={15}
                        />
                        {t("and other AIs")}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center mt-8 gap-4">
              <div className="text-[14px] text-content font-semibold">
                {t("Placements in")}
              </div>
              <div className="flex justify-center gap-[10px]">
                {["magazines", "blogs", "news outlets"].map((text, index) => (
                  <div
                    key={index}
                    className="text-[14px] text-content py-[6px] px-[16px] bg-[#F6F8FA] rounded-full"
                  >
                    {t(text)}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 p-[24px] rounded-[6px] bg-[#F5F8FA]">
              <div className="p-[12px]">
                <div className="text-center text-[#2B456B] font-medium">
                  {t("How many brand mentions would you like to buy?")}
                </div>

                <div className="w-full max-w-3xl mx-auto mt-10">
                  <ConfigProvider
                    theme={{
                      components: {
                        Slider: {
                          dotSize: 12,
                          handleSize: 24,
                          handleSizeHover: 24,
                          railSize: 8,
                          trackBg: "#3E4FEA",
                          handleColor: "#3E4FEA",
                          dotActiveBorderColor: "#3E4FEA",
                        },
                      },
                    }}
                  >
                    <StyledSliderContainer>
                      <Slider
                        min={8}
                        max={16}
                        marks={{
                          8: t("8 Links"),
                          10: t("10 Links"),
                          12: t("12 Links"),
                          14: t("14 Links"),
                          16: t("16 Links"),
                        }}
                        value={value}
                        onChange={setValue}
                        dots={false}
                        step={2}
                      />
                    </StyledSliderContainer>
                  </ConfigProvider>
                </div>
              </div>

              <div className="mt-8 relative flex flex-col justify-center items-center">
                <div className="flex relative gap-4 items-center justify-center max-w-min">
                  <div className="text-center whitespace-nowrap text-[#2B456B] font-medium text-[36px] leading-[40px]">
                    {formatNumber(selectedEnterprisePackage?.PRICE, lang)},- €
                  </div>
                  <div className="bg-[#2B456B] absolute left-[160px] whitespace-nowrap text-white px-4 py-[4px] rounded-full text-xs font-medium">
                    <span className="text-[#27ff2d]">
                      SAVE{" "}
                      {formatNumber(selectedEnterprisePackage?.SAVED, lang)} €
                    </span>
                  </div>
                </div>

                <div className="text-center text-sm leading-[18px] font-[300] mt-2">
                  {t("One-time link building,")} <br />{" "}
                  {t("no long-term contract.")}
                </div>
              </div>

              <div className="flex gap-3 mt-8">
                <Button
                  $color="#3E4FEA"
                  type="primary"
                  block
                  className=" mx-auto text-white h-[48px] !rounded-full font-medium px-8"
                  onClick={() => handleBuyNow(selectedEnterprisePackage!)}
                >
                  {t("Buy now!")}
                </Button>
                <Button
                  $color="#FFFFFF"
                  type="primary"
                  block
                  className={clsx(
                    "h-[48px] !rounded-full !text-[#2B456B] font-medium px-8 mx-auto",
                    {
                      "!bg-[#FFFFFF] !cursor-default": isInCart(
                        enterprisePackages?.find(
                          (pkg) => pkg.ITEMS_COUNT === value
                        )!
                      ),
                    }
                  )}
                  onClick={() => {
                    if (
                      !selectedEnterprisePackage ||
                      isInCart(selectedEnterprisePackage)
                    )
                      return;
                    handleProductAdd(selectedEnterprisePackage.ID);
                  }}
                >
                  {selectedEnterprisePackage &&
                  isInCart(selectedEnterprisePackage) ? (
                    <div className="flex items-center justify-center">
                      <Button
                        type="text"
                        onClick={() =>
                          selectedEnterprisePackage &&
                          handleProductRemove(selectedEnterprisePackage.ID)
                        }
                        className="flex items-center justify-center"
                      >
                        <MinusIcon className="h-5 w-5" />
                      </Button>
                      <span
                        style={{
                          margin: "0 8px",
                          minWidth: "2rem",
                          textAlign: "center",
                        }}
                      >
                        {selectedEnterprisePackage
                          ? cart.ITEMS?.filter(
                              (i) =>
                                i.OT_PRODUCT_ID == selectedEnterprisePackage.ID
                            )?.length
                          : 0}
                      </span>
                      <Button
                        type="text"
                        onClick={() =>
                          selectedEnterprisePackage &&
                          handleProductAdd(selectedEnterprisePackage.ID)
                        }
                        className="flex items-center justify-center"
                      >
                        <PlusIcon className="h-5 w-5" />
                      </Button>
                    </div>
                  ) : (
                    <>{t("Add to Cart")}</>
                  )}
                </Button>
              </div>

              <div className="flex justify-center items-center text-[13px] text-[#2B456B] mt-4 gap-1">
                <CalendarIcon2 className="w-[16px] inline" />
                <span className="leading-[20px] mt-[2px]">
                  {t("Schedule your Links")}
                </span>
              </div>
            </div>
          </div>
          <div className="col-span-1 bg-[#0C111D] rounded-[20px] p-8 relative overflow-hidden">
            <div className="text-white font-bold text-[36px]">
              {t("Any questions?")}
            </div>
            <div className="text-white text-sm mt-1">
              {t(
                "Reach out via live chat for quick answers to your questions about our Brand Mentions or book an appointment with our team."
              )}
            </div>
            <div className="mt-6 flex  gap-4">
              <Button
                id="launch-chat"
                $color="#E1FF00"
                className="border-none !text-[#0C111D] font-bold text-sm h-[42px] !rounded-full w-[140px]"
              >
                {t("Chat now!")}
              </Button>
              {/* <Button
                $color="#FFFFFF"
                onClick={() => setVideoPopup(true)}
                className="border-none !text-[#0C111D] font-bold text-sm h-[42px] !rounded-full w-[140px]"
              >
                <span className="font-medium"> {t("Watch video")}</span>
                <PlayCircleIcon className="w-[16px] -mr-1 -mt-[1px]" />
              </Button> */}
            </div>
            <Image
              src={`/assets/png/chat-big.png`}
              alt="Chat Support"
              className="absolute top-[262px] left-0 w-[200px]"
              width={210}
              height={210}
            />
            <Image
              src={`/assets/png/chat2-big.png`}
              alt="Chat Support"
              className="absolute top-[220px] right-0 w-[148px]"
              width={230}
              height={220}
            />

            <Image
              src={`/assets/png/julian2final.png`}
              alt="Chat Support"
              className="absolute -bottom-[180px] -right-[460px] min-w-[1200px]"
              width={1000}
              height={1000}
            />
          </div>
        </div>

        {/* How it works */}
        <div className="mt-8 relative p-8">
          <div className="text-[#2B456B] font-medium text-[32px] leading-[40px]">
            {t("How it works")}
          </div>
          <div className="mt-[42px]">
            <div className="flex justify-between items-center gap-12">
              {BrandMentionsHowItWorks.map((step, i) => (
                <React.Fragment key={step.num}>
                  <div className="flex flex-col max-w-sm relative">
                    <div className="flex items-center justify-center w-[52px] h-[52px] rounded-full border-[2.5px] border-[#2B456B] font-bold text-[26px] text-[#2B456B]">
                      {step.num}
                    </div>
                    <h3 className="mt-4 font-medium text-[#2B456B] leading-[24px]">
                      {step.num}. {t(step.title)}
                    </h3>
                    <p className=" text-sm text-[#2B456B] leading-[20px]">
                      {t(step.text)}
                    </p>
                  </div>
                  {i < BrandMentionsHowItWorks.length - 1 && (
                    <div className="flex items-center justify-center pt-4">
                      <ChevronRightIcon className="w-[32px] h-[32px] text-[#2B456B]" />
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="mt-8 grid grid-cols-2 gap-8">
          {BrandMentionsFeatures.map((feature, index) => (
            <div
              key={index}
              className="bg-white  rounded-[20px] grid grid-cols-12 gap-6"
            >
              <div className="col-span-8 p-8">
                <div className="text-[32px] max-w-full font-medium leading-[120%]">
                  {t(feature.title)}
                </div>
                <div className="text-sm mt-4">{t(feature.description)}</div>
              </div>
              <div className="col-span-4 py-6 relative flex justify-end items-center">
                <Image
                  src={feature.image}
                  alt={feature.title}
                  className={feature.classes}
                  width={400}
                  height={400}
                />
              </div>
            </div>
          ))}
        </div>

        {/* FAQs */}
        <div className="mt-8 text-content p-8">
          <div>
            <div className="text-[32px] leading-[28px] font-medium">
              {t("Frequently asked questions")}
            </div>
            <div className="text-[14px] mt-[12px]">
              {t(
                "We've compiled the most frequently asked questions about our Brand Mentions packages for you."
              )}
            </div>
          </div>

          <div className="divide-y mt-6">
            {BrandMentionsFAQs.map((faq) => (
              <div
                key={faq.id}
                className="py-[24px] flex gap-5 justify-between cursor-pointer"
                onClick={() => toggleShowMore(faq.id)}
              >
                <div>
                  <div className="pb-2 text-[15px] font-semibold">
                    {t(faq.question)}
                  </div>

                  <StyledAns
                    showMore={showMore}
                    index={faq.id}
                    className="text-[15px] space-y-2"
                  >
                    {faq.content.map((c: any, i: number) => {
                      if (c.type === "p") {
                        return <div key={i}>{t(c.text)}</div>;
                      }

                      if (c.type === "pPrefix") {
                        return (
                          <div key={i}>
                            <span className="font-semibold mr-2">
                              {t(c.prefix)}
                            </span>
                            <span>{t(c.text)}</span>
                          </div>
                        );
                      }

                      if (c.type === "ul") {
                        return (
                          <div key={i}>
                            <ul className="list-disc list-inside">
                              {c.items.map((li: string, idx: number) => (
                                <li key={idx}>{t(li)}</li>
                              ))}
                            </ul>
                          </div>
                        );
                      }

                      return null;
                    })}
                  </StyledAns>
                </div>
                <div>
                  {showMore === faq.id ? (
                    <button>
                      <MinusCircleIcon className="w-5 h-5 stroke-[#98A2B3]" />
                    </button>
                  ) : (
                    <button>
                      <PlusCircleIcon className="w-5 h-5 stroke-[#98A2B3]" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex rounded-[16px] py-[64px] px-[32px] bg-[#0C111D] relative overflow-hidden">
          <div className="w-full">
            <div className="text-white font-medium text-[32px]">
              {t("Our team is your team too.")}
            </div>
            <div className="text-[#FFFFFFCC] text-[18px] mt-[32px] max-w-xl">
              {t(
                "With our brand mentions packages, you save time and effort. We take care of the entire planning, content creation, and publication – for maximum impact & visibility."
              )}
            </div>
            <div className="mt-4 space-y-2">
              {[
                "Personal support with every order.",
                "Editors & link building experts by your side.",
                "Full transparency and reports of all mentions",
              ].map((item, index) => (
                <div className="flex items-center" key={index}>
                  <CheckCircleIcon className="w-5 h-5 stroke-[#98A2B3]" />
                  <span className="text-[#FFFFFFCC] text-[15px] ml-2">
                    {t(item)}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex gap-4 mt-8">
              <Button
                $color="#E1FF00"
                id="launch-chat"
                className="border-none !text-[#2B456B] font-bold text-sm h-[48px] !rounded-full px-4 py-3"
              >
                {t("Chat now!")}
              </Button>
              {/* <Button
                $color="#E1FF00"
                onClick={() => setVideoPopup(true)}
                className="border-none !text-[#2B456B] font-bold text-sm h-[48px] !rounded-full px-4 py-3"
              >
                <div className="flex items-center gap-2">
                  <PlayCircleIcon className="w-5 h-5 -mr-1" />
                  <span>{t("Watch Video")}</span>
                </div>
              </Button> */}
            </div>
          </div>
          <Image
            src={`/assets/png/Laura.png`}
            alt="Chat Support"
            className="absolute bottom-[0px] right-[160px] h-[430px] w-auto z-[2]"
            width={500}
            height={500}
          />
          <Image
            src={`/assets/png/julian2final.png`}
            alt="Chat Support"
            className="absolute -bottom-[120px] -right-[240px] h-[580px] w-auto z-[1] "
            width={500}
            height={500}
          />
        </div>
      </div>

      {/* Video Popup */}
      <Modal
        closable={{ "aria-label": "Custom Close Button" }}
        open={videoPopup}
        footer={null}
        onCancel={() => setVideoPopup(false)}
        width={920}
        closeIcon={null}
        styles={{ body: { padding: 12 } }}
      >
        <div className="relative pt-[56.25%]">
          <iframe
            src="https://www.youtube.com/embed/h7DrMELV2q8"
            title="Video Player"
            className="absolute top-0 left-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>
      </Modal>
    </div>
  );
};

export default BrandMentions;

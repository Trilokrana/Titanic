"use client";
import Button from "@/components/Customized/Button";
import Modal from "@/components/Customized/Modal";
import {
  CalendarIcon2,
  CheckIcon2,
  InfoCircleIcon2,
  PlusCircleIcon,
} from "@/components/Icons";
import NeedHelpPopoverContent from "@/components/Others/NeedHelpPopoverContent";
import Show from "@/components/Others/Show";
import { useShared } from "@/context/SharedContext";
import {
  ForumlinksCheckList,
  ForumlinksFaqs,
  ForumlinksFeatures,
  ForumlinksHeaders,
  ForumlinksHowItWorks,
} from "@/data/forenlinks";
import { OT_PRODUCT } from "@/types/ot-products";
import Axios from "@/utils/axios";
import { formatNumber } from "@/utils/functions";
import { QuestionCircleOutlined } from "@ant-design/icons";
import {
  CheckCircleIcon,
  ChevronRightIcon,
  MinusCircleIcon,
  MinusIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";
import { Badge, ConfigProvider, Popover, Slider, Spin } from "antd";
import clsx from "clsx";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useRouter } from "@/i18n/routing";
import React, { useEffect, useMemo, useState } from "react";
import styled, { createGlobalStyle } from "styled-components";
import { useMessage } from "@/hooks/useMessage";

const StyledSliderContainer = styled.div`
  .ant-slider-mark-text {
    white-space: nowrap;
    color: #2b456b;
  }

  .ant-slider-mark {
    margin-top: 12px;
  }

  /* Force filled thumb for normal state; keep hover/focus matching */
  .ant-slider .ant-slider-handle::after {
    background-color: #3e4fea;
  }

  .ant-slider .ant-slider-handle:hover::after,
  .ant-slider .ant-slider-handle:active::after,
  .ant-slider .ant-slider-handle:focus-visible::after {
    background-color: #3e4fea;
  }
`;

interface IStyledAnsProps {
  showmore: any;
  index: number;
}

const StyledAns = styled.div<IStyledAnsProps>`
  height: ${(props) => (props.showmore === props.index ? "auto" : "0px")};
  transition:
    opacity 0.5s ease,
    visibility 0.5s linear;
  opacity: ${(props) => (props.showmore === props.index ? 1 : 0)};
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

export default function Forumlinks() {
  const router = useRouter();
  const t = useTranslations("FormLinks");
  const lang = useLocale();
  const { customer, cart, updateCart } = useShared();
  const [value, setValue] = useState(24);
  const [showMore, setShowMore] = useState<any>(null);
  const [videoPopup, setVideoPopup] = useState(false);
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const message = useMessage();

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

  const fetchForumlinks = async () => {
    try {
      setLoading(true);
      const { data } = await Axios.post("/api/v2/others/get-ot-product", {
        TYPE: "FORUMLINKS",
      });
      setData(data);
    } catch (error) {
      message.error(t("Failed to fetch forum links"));
    } finally {
      setLoading(false);
    }
  };

  const getSavedAmount = (
    basePrice: number,
    links: number,
    price: number,
    sale: number
  ) => {
    return (
      Math.round((links * basePrice) / 4 - price) +
      Math.round(price * (sale / 100))
    );
  };

  const getPackages = (type = "BASE") => {
    let tail = "";
    let startPrice = 89;

    startPrice = data?.find((pkg) => pkg.NAME.includes("START"))?.PRICE;

    const packages = data
      ?.filter((pkg) =>
        type === "BASE"
          ? !pkg.NAME.includes("ENTERPRISE")
          : pkg.NAME.includes("ENTERPRISE")
      )
      ?.map((pkg, index) => {
        // console.log(
        //   "saved",
        //   getSavedAmount(startPrice, pkg.ITEMS_COUNT, pkg.PRICE)
        // );
        return {
          ...pkg,
          SAVED: getSavedAmount(
            startPrice,
            pkg.ITEMS_COUNT,
            pkg.PRICE,
            pkg.SALE
          ),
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
    fetchForumlinks();
  }, []);

  const basePackages = getPackages("BASE");
  const enterprisePackages = getPackages("ENTERPRISE");

  // Memoized selected enterprise package to avoid repetitive find operations
  const selectedEnterprisePackage = useMemo(() => {
    return enterprisePackages?.find((pkg) => pkg.ITEMS_COUNT === value);
  }, [enterprisePackages, value]);

  // Small helper to render a two-column checklist from a flat array of strings.
  // This reduces repeated markup in the Enterprise feature list.
  const TwoColChecklist: React.FC<{ items: string[] }> = ({ items }) => {
    const rows: string[][] = [];
    for (let i = 0; i < items.length; i += 2) {
      rows.push(items.slice(i, i + 2));
    }

    return (
      <div className="mt-8 space-y-2">
        {rows.map((pair, idx) => (
          <div key={idx} className="grid grid-cols-2 justify-between  flex-1">
            <div className="flex items-start gap-3">
              <CheckIcon2
                stroke="#3E4FEA"
                className="h-[18px] w-[18px] mt-[2px]"
              />
              <span className="text-[14px] text-content max-w-[230px]">
                {t(pair[0])}
              </span>
            </div>

            <div className="flex items-start gap-3">
              <CheckIcon2
                stroke="#3E4FEA"
                className="h-[18px] w-[18px] mt-[2px]"
              />
              <span className="text-[14px] text-content max-w-[230px]">
                {pair[1] ? t(pair[1]) : null}
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  };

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
        {/* Hero area */}
        <div className="grid grid-cols-2 gap-4 rounded-t-2xl">
          {/* Heading content */}
          <div className="space-y-[24px]">
            <div className="flex items-center gap-4">
              <div className="rounded-[20px] h-[38px] bg-[#F5F8FA] max-w-fit px-[22px] py-[7px] font-medium text-[#2B456B] text-[14px] leading-[24px]">
                {t("FORUMLINKS_TITLE")}
              </div>
              {/* <div className="rounded-[20px] bg-[#2B456B] max-w-fit h-[34px] px-[18px] flex items-center font-medium text-[#fff] text-[14px]">
                <span className="text-[#27ff2d]">20% OFF</span>
              </div> */}
            </div>
            <div className="space-y-[24px]">
              <h1 className="text-[#2B456B] font-medium text-[36px] leading-[120%] max-w-[515px]">
                {t("FORUMLINKS_HERO_TITLE")}
              </h1>
              <div>
                <ul className="space-y-2">
                  {ForumlinksHeaders.map((item, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckIcon2 className="w-[18px] stroke-[#3E4FEA]" />
                      <span className="text-[16px] leading-[24px] text-[#2B456B] -mt-[2px]">
                        {t(item)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex gap-2">
                <div>
                  <InfoCircleIcon2 className="w-[20px] h-[20px]" />
                </div>
                <div className="text-12 font-normal max-w-[500px]">
                  {t("FORUMLINKS_DISCLAIMER")}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button
                $color="#3E4FEA"
                className="!text-white !font-medium !border-none !py-[12px] !px-[16px] !text-[14px] !rounded-[42px] !h-[48px] !shadow-none"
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
          <div className="relative flex justify-end items-end pt-[60px]">
            <Image
              src={`/assets/svg/forumlink-banner-new.svg`}
              alt="Description of image"
              width={288}
              height={300}
              className="object-cover w-[520px]"
            />
          </div>
        </div>

        {/* Help Buttons */}
        <div className="flex justify-end mt-[48px] gap-4 relative">
          {/* <Link
            href={`https://www.nr-kurier.de/artikel/147927-so-steigern-werbeartikel-die-bekanntheit-ihrer-marke`}
            target="_blank"
          >
            <Button
              icon={<LinkOutlined />}
              className="bg-[#FFFFFF] h-[60px] !rounded-[170px] px-4 font-medium text-[16px] text-[#475467]"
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
              className="bg-[#FFFFFF] !h-[60px] !rounded-[170px] !px-4 !font-medium !text-[16px] !text-[#475467]"
            >
              <span>{t("Help")}</span>
            </Button>
          </Popover>
        </div>

        {/* Products */}
        <div id="products-section" className="grid grid-cols-3 mt-[32px] gap-8!">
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
                    <span>
                      {pkg.ITEMS_COUNT} {t("FORUMLINKS_TITLE")}
                    </span>
                  </p>
                </div>
                <div className="mt-8 space-y-2">
                  <div className="mt-3 flex flex-col gap-3">
                    {ForumlinksCheckList.map((info, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        <CheckIcon2
                          stroke="#3E4FEA"
                          className="h-[18px] w-[18px] mt-[2px]"
                        />
                        <span className="text-[14px] text-content max-w-[260px]">
                          {t(info)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-8">
                  <div className=" text-center text-[#2B456B] font-semibold text-[14px]">
                    {t("Benefits")}
                  </div>
                  <div className="mt-[10px] flex justify-center gap-4">
                    {["Authentic", "Handpicked", "Sustainable"].map(
                      (text, idx) => (
                        <div
                          key={idx}
                          className="bg-[#F6F8FA] px-[16px] py-[6px] rounded-[100px] flex flex-col items-center"
                        >
                          <span className="text-[13px] font-medium text-[#2B456B]">
                            {t(text)}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>
                <div className="mt-8 py-[24px] rounded-[6px] bg-[#F5F8FA] relative">
                  <div className="text-center text-[#369F17] font-medium text-[36px] mt-4">
                    {Math.round(pkg.PRICE * (1 - pkg.SALE / 100))},- €
                  </div>
                  {/* <div className="text-center text-[#2B456B] font-medium text-[24px] line-through -mt-1 mb-1">
                    {pkg.PRICE}€
                  </div> */}
                  <div className="text-center text-sm leading-[16px] font-[300]">
                    {t("One-time link building,")} <br />{" "}
                    {t("NO_LONG_TERM_CONTRACT")}
                  </div>
                  <div className="mt-6 px-[24px] flex flex-col justify-center gap-3">
                    <Button
                      $color="#3E4FEA"
                      type="primary"
                      block
                      className="text-white !h-[48px] !rounded-full !font-medium"
                      onClick={() => handleBuyNow(pkg)}
                    >
                      {t("Buy now!")}
                    </Button>
                    <Button
                      $color="#FFFFFF"
                      type="primary"
                      block
                      className={clsx(
                        "!h-[48px] !rounded-full !text-[#2B456B] !font-medium",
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
        <div className="grid grid-cols-3 gap-8 mt-[32px]">
          <div className="col-span-2 bg-white p-8 rounded-[20px] w-full">
            <div className="text-[36px] text-center font-medium leading-[44px]">
              Enterprise
            </div>
            <div className="text-center text-[16px] text-medium">
              {t("Choose Forumlinks")}
            </div>

            <TwoColChecklist items={ForumlinksCheckList} />

            <div className="flex flex-col items-center mt-10 gap-4">
              <div className="text-[14px] text-content font-semibold">
                {t("Benefits")}
              </div>
              <div className="flex justify-center gap-[10px]">
                {["Authentic", "Handpicked", "Sustainable"].map(
                  (text, index) => (
                    <div
                      key={index}
                      className="text-[14px] text-content py-[6px] px-[16px] bg-[#F6F8FA] rounded-full"
                    >
                      {t(text)}
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="mt-8 p-[24px] rounded-[6px] bg-[#F5F8FA]">
              <div className="p-[12px]">
                <div className="text-center text-[#2B456B] font-medium">
                  {t("HOW_MANY_FORUMLINKS_QUESTION")}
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
                        min={16}
                        max={32}
                        marks={{
                          16: t("16 Links"),
                          20: t("20 Links"),
                          24: t("24 Links"),
                          28: t("28 Links"),
                          32: t("32 Links"),
                        }}
                        value={value}
                        onChange={setValue}
                        dots={false}
                        step={4}
                      />
                    </StyledSliderContainer>
                  </ConfigProvider>
                </div>
              </div>

              <div className="mt-8 relative flex flex-col justify-center items-center">
                <div className="flex relative gap-4 items-center justify-center max-w-min">
                  <div>
                    <div className="text-center whitespace-nowrap text-black/70 font-medium text-[36px] leading-[40px]">
                      {formatNumber(
                        Math.round(
                          selectedEnterprisePackage?.PRICE *
                          (1 - selectedEnterprisePackage?.SALE / 100)
                        ),
                        lang
                      )}
                      ,- €
                    </div>
                    {/* <div className="text-center text-[#2B456B] font-medium text-[20px] line-through mb-1">
                      {selectedEnterprisePackage?.PRICE}€
                    </div> */}
                  </div>
                  <div className="bg-[#2B456B] absolute top-0 left-[160px] whitespace-nowrap text-white px-4 py-[4px] rounded-full text-xs font-medium">
                    <span className="text-[#27ff2d]">
                      SAVE{" "}
                      {formatNumber(selectedEnterprisePackage?.SAVED, lang)} €
                    </span>
                  </div>
                </div>

                <div className="text-center text-sm leading-[18px] font-[300] mt-2">
                  {t("One-time link building,")} <br />{" "}
                  {t("NO_LONG_TERM_CONTRACT")}
                </div>
              </div>

              <div className="flex gap-3 mt-8">
                <Button
                  $color="#3E4FEA"
                  type="primary"
                  block
                  className=" mx-auto text-white! !h-[48px] !rounded-full !font-medium !px-8"
                  onClick={() => handleBuyNow(selectedEnterprisePackage!)}
                >
                  {t("Buy now!")}
                </Button>
                <Button
                  $color="#FFFFFF"
                  type="primary"
                  block
                  className={clsx(
                    "!h-[48px] !rounded-full !text-[#2B456B] !font-medium !px-8 mx-auto",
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
            <div className="text-white! font-bold text-[36px]">
              {t("Any questions?")}
            </div>
            <div className="text-white! text-sm mt-1">
              {t("FORUMLINKS_CHAT_TEXT")}
            </div>
            <div className="mt-6 flex  gap-4">
              <Button
                id="launch-chat"
                $color="#E1FF00"
                className="border-none !text-[#0C111D] !font-bold !text-sm !h-[42px] !rounded-full !w-[140px]"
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
        <div className="mt-8 relative py-8">
          <div className="text-[#2B456B] font-medium text-[32px] leading-[40px] px-8">
            {t("How it works")}
          </div>
          <div className="mt-[32px] px-8">
            <div className="flex justify-between items-center gap-12 px-4">
              {ForumlinksHowItWorks.map((step, i) => (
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
                  {i < ForumlinksHowItWorks.length - 1 && (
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
          {ForumlinksFeatures.map((feature, index) => (
            <div
              key={index}
              className="bg-white  rounded-[20px] grid grid-cols-10 gap-6"
            >
              <div className="col-span-6 p-8">
                <div className="text-[32px] max-w-[250px] font-medium leading-[120%]">
                  {t(feature.title)}
                </div>
                <div className="text-sm mt-4 max-w-[250px]">
                  {t(feature.description)}
                </div>
              </div>
              <div className="col-span-4 relative flex justify-end items-center">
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
        <div className="mt-8 text-content py-8">
          <div className="px-8">
            <div className="text-[32px] leading-[28px] font-medium">
              {t("Frequently asked questions")}
            </div>
            <div className="text-[14px] mt-[12px]">
              {t("FORUMLINKS_FAQ_INTRO")}
            </div>
          </div>

          <div className="divide-y mt-6 px-8">
            {ForumlinksFaqs.map((item, index) => (
              <div
                key={index}
                className="py-[24px] flex gap-5 justify-between cursor-pointer"
                onClick={() => toggleShowMore(index)}
              >
                <div>
                  <div className="pb-2 text-[15px] font-semibold">
                    {t(item.question)}
                  </div>

                  <StyledAns
                    showmore={showMore}
                    index={index}
                    className="text-[15px]"
                  >
                    {t(item.answer)}
                  </StyledAns>
                </div>
                <div>
                  {showMore === index ? (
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

        {/* Banner bottom */}
        <div className="">
          <div className="flex rounded-[16px] py-[64px] px-[32px] bg-[#0C111D] relative overflow-hidden">
            <div className="w-full">
              <div className="text-white! font-medium text-[32px]">
                {t("OUR_TEAM_IS_YOUR_TEAM")}
              </div>
              <div className="text-[#FFFFFFCC] text-[18px] mt-[32px] max-w-xl">
                {t("FORUMLINKS_TEAM_DESC")}
              </div>
              <div className="mt-4 space-y-2">
                {[
                  "PERSONAL_SUPPORT_ORDER",
                  "EDITORS_EXPERTS_SIDE",
                  "TRANSPARENCY_GUARANTEE_6_MONTHS",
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
                  className="border-none !text-[#2B456B] !font-bold text-sm !h-[48px] !rounded-full !px-4 !py-3"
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
}

import Button from "@/components/Customized/Button";
import {
  ChartIllustration,
  EmptyIllustration,
} from "@/components/Customized/Illustrations";
import Ratings from "@/components/Customized/Ratings";
import { AIcon, ExportIcon } from "@/components/Icons";
import FavoriteDropdown from "@/components/Orders/FavoriteDropdown";
import BasicMeta from "@/components/Others/BasicMeta";
import { useShared } from "@/context/SharedContext";
import { IProduct } from "@/types/product";
import Axios from "@/utils/axios";
import {
  applyDiscount,
  formatNumber,
  isCustomerDiscount,
} from "@/utils/functions";
import { Spin, Tabs, message } from "antd";
import clsx from "clsx";
//import { Spinner } from "flowbite-react";
import moment from "moment";
//import useTranslation from "next-translate/useTranslation";
import Link from "next/link";
//import { useSearchParams } from "next/navigation";
//import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import styled from "styled-components";
import { useTranslations, useLocale } from "next-intl";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

const CustomTabs = styled(Tabs)`
  & .ant-tabs-tab {
    font-size: 14px !important;
    font-weight: 600;
    color: #344054;
  }

  & .ant-tabs-ink-bar {
    background-color: #3466ca !important;
  }
`;

const Stats = [
  {
    label: "Domain Rating",
    key: "DR",
    url: "ahrefs.com",
    icon: <AIcon className="h-[16px] w-[16px]" />,
  },
  {
    label: "Domain Authority",
    key: "DA",
    url: "moz.com",
    icon: (
      <svg
        width={16}
        height={16}
        viewBox="0 0 15 15"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width={15} height={15} rx={4} fill="#53A9DC" />
        <path
          d="M4.62781 5.05671H5.84158L7.69154 7.61818L9.55823 5.05671H10.772V11H9.43267V7.34195L7.69991 9.736L5.95878 7.33357V11H4.62781V5.05671Z"
          fill="white"
        />
      </svg>
    ),
  },
  {
    label: "Referring Domains",
    key: "RD",
    url: "ahrefs.com",
    icon: <AIcon className="h-[16px] w-[16px]" />,
  },
  {
    label: "Sichtbarkeitsindex",
    key: "SI",
    url: "sistrix.de",
    icon: (
      <svg
        width={16}
        height={16}
        viewBox="0 0 15 15"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width={15} height={15} rx={4} fill="#1876BB" />
        <rect width={15} height={15} rx={4} fill="#1876BB" />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M7.08333 3.4375C5.0698 3.4375 3.4375 5.0698 3.4375 7.08333C3.4375 9.09687 5.0698 10.7292 7.08333 10.7292C7.97759 10.7292 8.79666 10.4072 9.43093 9.87287L10.6124 11.0543C10.7344 11.1763 10.9323 11.1763 11.0543 11.0543C11.1763 10.9323 11.1763 10.7344 11.0543 10.6124L9.87287 9.43093C10.4072 8.79666 10.7292 7.97759 10.7292 7.08333C10.7292 5.0698 9.09687 3.4375 7.08333 3.4375ZM4.0625 7.08333C4.0625 5.41497 5.41497 4.0625 7.08333 4.0625C8.75169 4.0625 10.1042 5.41497 10.1042 7.08333C10.1042 8.75169 8.75169 10.1042 7.08333 10.1042C5.41497 10.1042 4.0625 8.75169 4.0625 7.08333Z"
          fill="white"
        />
      </svg>
    ),
  },
  {
    label: "Organischer Traffic",
    key: "TRAFFIC",
    url: "semrush.com",
    icon: <AIcon className="h-[16px] w-[16px]" />,
  },
  {
    label: "Domain (TLD)",
    key: "TLD",
    url: null,
    icon: <AIcon className="h-[16px] w-[16px]" />,
  },
];

export default function ProductPage() {
  const t = useTranslations("Backlinks");
  const lang = useLocale();

  const { customer } = useShared();
  const { get } = useSearchParams();
  const { updateCart } = useShared();
  const router = useRouter();
  const [product, setProduct] = useState<IProduct>({} as IProduct);
  const [loading, setLoading] = useState(true);
  const [addingBundle, setAddingBundle] = useState(false);

  const handleProductAdd = (redirectToCart = false) => {
    updateCart("ADD", [{ PRODUCT: product.DOMAIN }]);
    if (redirectToCart) {
      setTimeout(() => {
        router.push("/cart");
      }, 1000);
    }
  };

  const handleBundleAdd = async () => {
    updateCart("ADD", [{ PRODUCT: product.DOMAIN }]);
    setAddingBundle(false);
  };

  const fetchProduct = async () => {
    let dataToSend = {
      domain: decodeURIComponent(get("product") ?? ""),
    };

    let { data } = await Axios.post(
      "/api/contentlinks/get-product",
      dataToSend
    ).then((res) => res.data);

    if (data?.length) {
      if (data[0]?.AVAILABLE == false) {
        message.info("Product not available!");
        return router.push("/contentlinks");
      }

      setProduct(data[0]);
      // @ts-ignore
      gtag("event", "view_item", {
        items: [
          {
            item_id: data[0]?.ID,
            item_name: data[0]?.DOMAIN,
            price: data[0]?.PRICE,
            currency: "EUR",
            quantity: 1,
          },
        ],
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    if (loading) {
      fetchProduct();
    }
  }, [loading]);

  useEffect(() => {
    if (addingBundle) {
      handleBundleAdd();
    }
  }, [addingBundle]);

  return (
    <div>
      <BasicMeta title={decodeURIComponent(get("product") ?? "") ?? ""} />

      {!loading ? (
        <div className="grid gap-5 grid-cols-[repeat(24,minmax(0,1fr))]">
          <div className="col-[span_16_/_span_16] flex flex-col gap-[18px]">
            <div className="h-[65px] px-[28px] bg-white rounded-[8px] flex items-center">
              <span className="flex-1 text-18 font-semibold whitespace-pre-wrap break-words text-content">
                {product.DOMAIN}
              </span>

              <div className="flex gap-[8px]">
                <Link
                  target="_blank"
                  href={"http://" + product.DOMAIN}
                  className="flex justify-between items-center"
                >
                  <Button
                    className="shadow-none h-[40px] w-[40px] min-w-[40px] hover:bg-secondary !border-outline-2"
                    icon={
                      <ExportIcon
                        stroke="#475467"
                        className="h-[24px] w-[24px]"
                      />
                    }
                  />
                </Link>

                <FavoriteDropdown
                  product={product.DOMAIN}
                  buttonClassName="h-[40px] w-[40px] flex justify-center items-center bg-transparent hover:bg-secondary border !border-outline-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-[18px]">
              {Stats.map((item, index) => (
                <a
                  target="_blank"
                  href={`https://app.ahrefs.com/v2-site-explorer/overview?competitors=&countries=&dataMode=text&mode=subdomains&target=${product.DOMAIN}&volume_type=monthly`}
                >
                  <div
                    key={index}
                    className="h-[110px] px-[20px] py-[18px] bg-white text-content rounded-[8px] flex flex-col justify-between relative"
                  >
                    <div className="flex items-center gap-[10px] whitespace-nowrap text-14 font-medium">
                      <span className="shrink-0">{item.icon}</span>
                      <span>{t(item.label)}</span>
                    </div>

                    <div className="text-[26px] leading-20 font-semibold">
                      {/* @ts-ignore */}
                      {Number.isInteger(product[item.key])
                        ? // @ts-ignore
                          formatNumber(product[item.key], lang, false, false)
                        : // @ts-ignore
                          product[item.key]}
                    </div>

                    {!!item.url ? (
                      <>
                        {/* <Link
                        href={item.url}
                        className="flex gap-1.5 items-center"
                      >
                        <ExportIcon
                          stroke="#475467BF"
                          className="h-[10px] w-[10px] stroke-[2px]"
                        />
                        <span className="text-10 pb-[0.7px] font-medium">
                          {item.url}
                        </span>
                      </Link> */}

                        <ChartIllustration
                          className={"absolute right-[18px] bottom-[18px]"}
                        />
                      </>
                    ) : null}
                  </div>
                </a>
              ))}
            </div>

            <div className="bg-white rounded-[8px]">
              <CustomTabs
                tabBarStyle={{ padding: "0 32px", height: 70 }}
                tabBarExtraContent={{
                  right: (
                    <Ratings
                      rating={product.OVERALL_RATING}
                      starClasses={
                        "h-[16px!important] w-[16px!important] mr-[0.5rem!important] !cursor-default"
                      }
                    />
                  ),
                }}
              >
                <Tabs.TabPane key={"Information"} tab={t("Information")}>
                  <div className="pt-[10px] pb-[18px] px-[32px]">
                    <div>
                      <div className="text-16 leading-[38px] text-content font-medium">
                        {t("Categories")}
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-x-2 gap-y-2">
                        <Pills data={product.CATEGORIES} />
                      </div>
                    </div>

                    <div>
                      <div className="mt-5 text-16 leading-[38px] text-content font-medium">
                        {t("Ordering process")}
                      </div>
                      <div className="mt-1.5 pl-5 text-content text-14 leading-24">
                        <ol className="list-decimal">
                          <li className="mb-6">{t("Order Step one")}</li>
                          <li className="mb-6">{t("Order Step two")}</li>
                          <li className="mb-6">{t("Order Step three")}</li>
                        </ol>
                      </div>
                    </div>
                  </div>
                </Tabs.TabPane>

                <Tabs.TabPane key={"Reviews"} tab={t("Reviews")}>
                  <div className="max-h-[calc(100vh-200px)] overflow-auto p-[20px] flex flex-col gap-3">
                    {product.FEEDBACKS?.length ? (
                      product.FEEDBACKS.map((feedback, index) => (
                        <div
                          key={index}
                          className="p-[20px] rounded-md border border-[#DEE8F4]"
                        >
                          <div className="flex justify-between items-center gap-2">
                            <Ratings
                              rating={feedback.RATING}
                              starClasses={
                                "h-[16px!important] w-[16px!important] mr-[0.5rem!important]"
                              }
                            />
                            <span className="flex-1 text-14 text-content font-medium">
                              {feedback.NAME}
                            </span>
                            <span className="text-right text-14 text-content font-medium">
                              {moment(feedback.CREATED_AT).format("DD.MM.YYYY")}
                            </span>
                          </div>
                          {feedback.REVIEW && (
                            <div className="mt-[20px] text-14 leading-22 text-content font-normal">
                              {feedback.REVIEW}
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center">
                        <EmptyIllustration className="w-[150px]" />

                        <div className="text-primary text-16 font-semibold mt-2">
                          {t("No reviews available")}
                        </div>
                      </div>
                    )}
                  </div>
                </Tabs.TabPane>
              </CustomTabs>
            </div>
          </div>

          <div className="col-span-8 flex flex-col gap-[28px]">
            <div className="bg-white rounded-[8px]">
              <div className="h-[56px] px-[24px] font-medium border-b border-secondary flex items-center justify-between">
                <span>{t("Order")}</span>

                {/* <div className="h-[24px] w-[112px] text-14 font-bold flex items-center justify-center text-[#369F17] border-[rgba(54,159,23,0.80)] bg-[rgba(54,159,23,0.15)]">
                  10% {t("DISCOUNT!")}
                </div> */}
              </div>

              <div className="px-[24px] pb-[24px] text-content">
                <div className="h-[44px] border-b border-[#EEF0F3] flex justify-between items-center">
                  <span className="text-14">{t("Anchor")}</span>
                  <span className="text-14 font-semibold">
                    {t("Your choice")}
                  </span>
                </div>
                <div className="h-[44px] border-b border-[#EEF0F3] flex justify-between items-center">
                  <span className="text-14">{t("Turnaround")}</span>
                  <span className="text-14 font-semibold">{t("7 days")}</span>
                </div>
                <div className="h-[44px] border-b border-[#EEF0F3] flex justify-between items-center">
                  <span className="text-14">{t("Attribute")}</span>
                  <span className="text-14 font-semibold">{t("dofollow")}</span>
                </div>
                <div className="h-[44px] border-b border-[#EEF0F3] flex justify-between items-center">
                  <span className="text-14">{t("Language")}</span>
                  <span className="text-14 font-semibold">
                    {t(product.LANGUAGE ?? "-")}
                  </span>
                </div>
                <div className="h-[44px] border-b border-[#EEF0F3] flex justify-between items-center">
                  <span className="text-14">TLD</span>
                  <span className="text-14 font-semibold">{product.TLD}</span>
                </div>
                <div className="min-h-[44px] my-[10px] flex justify-between items-center">
                  <span className="text-14">{t("Price")}</span>
                  {product.SALE > 0 ||
                  customer.CUSTOMER_DISCOUNT > 0 ||
                  customer.CUSTOMER_DISCOUNT < 0 ? (
                    <div className="flex items-end">
                      <span
                        className={clsx(
                          "mb-[5px] mr-[3px] text-14 text-[#B42318] line-through font-bold",
                          { hidden: customer.CUSTOMER_DISCOUNT < 0 }
                        )}
                      >
                        € {formatNumber(Math.round(product.PRICE), lang)},-
                      </span>
                      <span
                        className={clsx("text-24 text-[#369F17] font-bold", {
                          "text-content": customer.CUSTOMER_DISCOUNT < 0,
                        })}
                      >
                        €{" "}
                        {formatNumber(
                          Math.ceil(
                            applyDiscount(
                              applyDiscount(
                                +product.PRICE,
                                customer.CUSTOMER_DISCOUNT,
                                isCustomerDiscount(customer)
                              ),
                              product.SALE
                            )
                          ),
                          lang
                        )}
                        ,-
                      </span>
                    </div>
                  ) : (
                    <span className="text-24 text-content font-bold">
                      {lang === "de"
                        ? `${formatNumber(Math.ceil(+product.PRICE), lang)} €`
                        : `€ ${formatNumber(Math.ceil(+product.PRICE), lang)}`}
                    </span>
                  )}
                </div>

                <Button
                  block
                  size="large"
                  $color="#369F17"
                  type="primary"
                  className="font-semibold mt-[16px]"
                  onClick={() => handleProductAdd(true)}
                >
                  {t("Order now!")}
                </Button>

                <Button
                  block
                  size="large"
                  $color="#F5F8FA"
                  className="border-0 font-semibold mt-[14px] text-[#369F17!important]"
                  onClick={() => handleProductAdd()}
                >
                  {t("Add To Basket")}
                </Button>
              </div>
            </div>

            <div className="bg-white rounded-[8px]">
              <div className="h-[65px] px-[24px] flex items-center justify-between">
                <div className="text-content text-16 font-semibold">
                  {t("Information")}
                </div>
              </div>

              <div className="w-full border-t border-[#E9EBEF]"></div>

              <div className="text-content p-[24px] text-14 leading-24">
                <div>
                  {t(
                    "Contact us via live chat or by phone - we'll be happy to help you find the best backlinks for your project!"
                  )}
                </div>

                <Button
                  block
                  size="large"
                  $color="#F5F8FA"
                  className="mt-[26px] border-0 font-semibold text-content"
                  href={`tel:${
                    lang === "de" ? "02223 7960039" : "+49 (0) 2223 7960039"
                  }`}
                >
                  {lang === "de" ? "02223 7960039" : "+49 (0) 2223 7960039"}
                </Button>

                <Button
                  block
                  size="large"
                  $color="#F5F8FA"
                  id="launch-chat"
                  className="mt-[14px] mb-[26px] border-0 font-semibold text-content"
                >
                  Online Chat
                </Button>

                <div>
                  {t(
                    "marketplace_tour_desc"
                  )}
                </div>

                <Link
                  target="_blank"
                  href={
                    lang === "de"
                      ? "https://calendly.com/d/cpnv-wzq-ztc/personliches-beratungsgesprach"
                      : "https://calendly.com/d/cqkv-txq-9p9/personal-consultation"
                  }
                >
                  <Button
                    block
                    size="large"
                    $color="#F5F8FA"
                    className="mt-[16px] border-0 font-semibold text-content"
                  >
                    {t("Find an appointment!")}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="col-span-12 h-[calc(100vh-200px)] flex justify-center items-center">
          <Spin />
        </div>
      )}
    </div>
  );
}

const Pills = ({ data }: { data: any }) => {
  const  t  = useTranslations("backlinks");

  const [showMore, setShowMore] = useState(false);

  if (!data?.length) {
    return <></>;
  }

  if (data.length > 10) {
    return (
      <>
        {data.slice(0, showMore ? 9999 : 10).map((i: any) => (
          <div
            key={i}
            className="h-[28px] py-[4px] px-[14px] text-12 leading-20 text-content bg-secondary rounded-[6px]"
          >
            {t(i)}
          </div>
        ))}

        <div
          onClick={() => setShowMore(!showMore)}
          className="cursor-pointer py-[4px] px-[10px] text-12 leading-20 text-content bg-secondary rounded-[6px] opacity-60"
        >
          {showMore ? "Show less" : `+${data.length - 10} More`}
        </div>
      </>
    );
  }

  return (
    <>
      {data.map((i: any) => (
        <div
          key={i}
          className="h-[28px] py-[4px] px-[14px] text-12 leading-20 text-content bg-secondary rounded-[6px]"
        >
          {t(i)}
        </div>
      ))}
    </>
  );
};

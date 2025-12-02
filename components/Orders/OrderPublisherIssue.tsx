import {
  AlternativeIcon,
  CompletedIcon,
  ContinueIcon,
  InfoIcon,
  LinkbrokerAIIcon,
  XCircledIcon,
} from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import { IOrderDetails } from "@/types/order";
import { IRecommendedProduct } from "@/types/search";
import Axios from "@/utils/axios";
import {
  applyDiscount,
  formatNumber,
  getPriceDifference,
  isCustomerDiscount,
} from "@/utils/functions";
import {
  ArrowLeftCircleIcon,
  ChevronUpIcon,
} from "@heroicons/react/24/outline";
import { loadStripe } from "@stripe/stripe-js";
import { AutoComplete, Checkbox, Collapse, Grid, message, Spin } from "antd";
import clsx from "clsx";
import { useTranslations, useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Link, useRouter, usePathname } from "@/i18n/routing";
import { useEffect, useState } from "react";
import styled from "styled-components";
import Button from "../Customized/Button";
import Input from "../Customized/Input";
import LottieLoader from "../Loader/LottieLoader";
import { Spinner } from "flowbite-react";

const formatBillionMillion = (num: number): string => {
  if (num >= 1e9) {
    return `${(num / 1e9).toFixed(2)} B`;
  } else if (num >= 1e6) {
    return `${(num / 1e6).toFixed(2)} M`;
  } else {
    return `${num}`;
  }
};

const content: Record<
  "PUBLISHER_NOT_RESPONDING" | "PUBLISHER_REJECTED",
  {
    title: string;
    descriptionKey1: string;
    descriptionKey2: string;
    descriptionKey3?: string;
  }
> = {
  PUBLISHER_NOT_RESPONDING: {
    title: "Publisher is not responding",
    descriptionKey1:
      "There are various reasons why we may not have received a response from the publisher yet. Sometimes delays occur if the publisher is dealing with a high workload or our request is still under review. In other cases, a publisher might not respond if they are on vacation or no longer publishing guest posts.",
    descriptionKey2:
      "If you would like us to <0>suggest alternatives</0> or if you wish to <0>cancel the order,</0> you can do so here. Without your action, we will <0>continue our efforts to reach the publisher.</0>",
    descriptionKey3:
      "We recommend to wait at least 2 weeks before taking an action.",
  },
  PUBLISHER_REJECTED: {
    title: "Publisher rejected the request",
    descriptionKey1:
      "A publisher might reject a request for reasons such as unsuitable content, changed policies, limited capacity, or quality requirements. We are looking for alternatives or can offer a refund.",
    descriptionKey2:
      "If you would like to <0>request alternatives</0> or if you wish to <0>cancel the order,</0> you can do so here.",
  },
};

const { useBreakpoint } = Grid;

const CustomCollapse = styled(Collapse)`
  width: 100%;

  & .ant-collapse-header,
  & .ant-collapse-content-box {
    padding-left: 0 !important;
    padding-right: 0 !important;
  }
  & .ant-collapse-header {
    padding-bottom: 0 !important;
    padding-top: 0 !important;
    align-items: center !important;
  }
  & .ant-collapse-extra {
    margin-top: 0px;
  }
`;

const CustomAutoComplete = styled(AutoComplete)`
  input {
    font-size: 14px !important;
    font-weight: 400 !important;
    box-shadow: none !important;
    &::placeholder {
      color: #cecfd280 !important;
    }
  }
  & .ant-select-selection-placeholder {
    color: "#34405480 !important";
  }
`;

export default function OrderPublisherIssue({
  order,
  onAction,
  onCancel,
  expand,
  type,
}: {
  order: IOrderDetails;
  onAction: (data: IOrderDetails) => void;
  onCancel: (reason: string) => void;
  expand: boolean;
  type: "PUBLISHER_NOT_RESPONDING" | "PUBLISHER_REJECTED";
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isXXL = useBreakpoint().xxl;
  const t = useTranslations("global");
  const lang = useLocale();
  const { customer, refreshCustomer } = useShared();

  const [useBalance, setUseBalance] = useState(false);
  const [collapseOpen, setCollapseOpen] = useState(false);
  const [showComparision, setShowComparision] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchSuggestions, setSearchSuggestions] = useState<
    IRecommendedProduct[]
  >([]);
  const [alternatives, setAlternatives] = useState<IRecommendedProduct[]>([]);
  const [findingAlternatives, setFindingAlternatives] = useState(false);
  const [selectingAlternatives, setSelectingAlternatives] = useState(false);
  const [showAlternatives, setShowAlternatives] = useState(false);
  const [showMoreAlternatives, setShowMoreAlternatives] = useState(false);
  const [showKeywordInput, setShowKeywordInput] = useState(false);
  const [keywordInputError, setKeywordInputError] = useState("");
  const [keywordInput, setKeywordInput] = useState("");
  const [currentProduct, setCurrentProduct] = useState<IRecommendedProduct>(
    {} as IRecommendedProduct,
  );
  const [selectedAlternative, setSelectedAlternative] =
    useState<IRecommendedProduct>({} as IRecommendedProduct);

  const [isLoading, setIsLoading] = useState(false);

  const getSearchAutoComplete = async (searchInput: string) => {
    setIsLoading(true);
    Axios.post("/api/v2/products/auto-complete-search", {
      search: searchInput,
    })
      .then((res: any) => {
        if (res.data?.error === null) {
          let results = res.data.data?.filter(
            (r: any) => r?.DOMAIN !== order?.PRODUCT,
          );
          setSearchSuggestions(results);
        }
      })
      .finally(() => setIsLoading(false));
  };

  const getSearchOptions = () => {
    if (isLoading) {
      return [
        {
          value: "loading",
          label: (
            <div className="flex items-center gap-2">
              <Spinner className="h-4 w-4" />
              <span className="text-12">Loading...</span>
            </div>
          ),
        },
      ];
    } else {
      return searchSuggestions.map((item: any) => ({
        value: item.DOMAIN,
        label: (
          <div className="h-[34px] flex items-center gap-[8px]">
            <div
              className={clsx(
                "text-16 font-medium flex flex-1 justify-between dark:text-[#fff]",
              )}
            >
              <span>{item.DOMAIN}</span>
            </div>
          </div>
        ),
      }));
    }
  };

  const handleChooseClick = () => {
    let _index = searchSuggestions.findIndex((i) => i.DOMAIN === searchText);

    if (_index > -1) {
      setSelectedAlternative(searchSuggestions[_index]);
    }

    if (selectedAlternative?.DOMAIN || _index > -1) {
      setShowComparision(true);
    }
  };

  const handleAlternativeSelect = (DOMAIN: String) => {
    const product = searchSuggestions.find((item) => item.DOMAIN === DOMAIN);
    setSelectedAlternative(product || ({} as IRecommendedProduct));
  };

  const handleFindAlternatives = async () => {
    await Axios.post("/api/v2/orders/suggest-alternatives", {
      orderId: order.ID,
      keyword: keywordInput,
    })
      .then((res) => {
        if (res.data?.PRODUCTS?.length) {
          setAlternatives(
            res.data?.PRODUCTS?.filter(
              (r: any) => r?.DOMAIN !== order?.PRODUCT,
            ),
          );
          setShowAlternatives(true);
          onAction({
            ...order,
            ALTERNATIVES_LINKFINDER_ID: res.data?.ID,
            ALTERNATIVES_LINKFINDER_AT: res.data?.CREATED_AT,
          });

          message.success("Alternatives are ready!");
        } else {
          setKeywordInputError(
            "No matches found! Please try with a different keyword.",
          );
        }
        setFindingAlternatives(false);
      })
      .catch(() => {
        setKeywordInputError(
          "No matches found! Please try with a different keyword.",
        );
      });
    setFindingAlternatives(false);
  };

  const handleSelectAlternative = async () => {
    await Axios.post("/api/v2/orders/select-alternative", {
      orderId: order.ID,
      detailId: order.FULFILLMENTS?.[0]?.FULFILLMENT_ID,
      alternative: selectedAlternative.DOMAIN,
      useBalance,
    })
      .then(async (res) => {
        if (res.data?.payment_needed === true) {
          // Load the Stripe library and create a Stripe instance
          const stripe = await loadStripe(res.data.publicKey);

          // Redirect the user to the Stripe checkout page with the session ID
          // await stripe?.redirectToCheckout({ sessionId: res.data.sessionId });
        } else if (res.data?.ID) {
          refreshCustomer();
          onAction(res.data);
          message.success("Alternative selected!");
        } else {
          message.error("Something went wrong!");
        }
        setSelectingAlternatives(false);
      })
      .catch(() => {
        setSelectingAlternatives(false);
        message.error("Something went wrong!");
      });
  };

  const handleAlternativeClick = (p: IRecommendedProduct) => () => {
    if (selectingAlternatives) return;

    if (!!!selectedAlternative?.DOMAIN) {
      setSelectedAlternative(p);
    } else {
      setSelectedAlternative({} as IRecommendedProduct);
    }
  };

  const handleSearchClick = () => {
    if (keywordInput?.length) {
      setFindingAlternatives(true);
    } else {
      message.info(
        `${t("Please enter a keyword you want to get alternatives for!")}`,
      );
    }
  };

  const fetchCurrentProduct = async () => {
    await Axios.post("/api/contentlinks/get-product", {
      domain: order.PRODUCT,
    }).then((res) => {
      if (res.data.data?.length) {
        setCurrentProduct(res.data.data?.[0]);
      }
    });
  };

  useEffect(() => {
    if (findingAlternatives) {
      handleFindAlternatives();
    }
  }, [findingAlternatives]);

  useEffect(() => {
    if (selectingAlternatives) {
      handleSelectAlternative();
    }
  }, [selectingAlternatives]);

  // useEffect(() => {
  //   if (
  //     order.ALTERNATIVES_LINKFINDER_ID?.length &&
  //     !alternatives?.length &&
  //     !order.ALTERNATIVE_SELECTED &&
  //     collapseOpen
  //   ) {
  //     setFindingAlternatives(true);
  //   }
  // }, [order.ALTERNATIVES_LINKFINDER_ID, collapseOpen, ]);

  useEffect(() => {
    if (collapseOpen && !!!currentProduct?.DOMAIN) {
      fetchCurrentProduct();
    }
  }, [collapseOpen, currentProduct?.DOMAIN]);

  useEffect(() => {
    if (expand) {
      setCollapseOpen(true);
    }
  }, [expand]);

  useEffect(() => {
    const alternative = searchParams.get("alternative");

    if (alternative && alternative.length) {
      Axios.post("/api/contentlinks/get-product", {
        domain: alternative,
      }).then((res) => {
        if (res.data.data?.length) {
          setCollapseOpen(true);
          setSelectedAlternative(res.data.data?.[0]);
          setSearchText(alternative);
          setShowComparision(true);
          setTimeout(() => {
            router.replace(pathname);
          }, 500);
        }
      });
    }
  }, [searchParams, router, pathname]);

  if (order.COMMON_STATUS === "CANCELLED") {
    return (
      <div className="text-content px-[32px] pt-[16px]">
        <div className="border border-[#FEC84B] rounded-[8px] px-[16px] pb-[16px]">
          <Link href="/transactions">
            <div className="flex gap-[16px]">
              <div className="mt-[20px]">
                <CompletedIcon />
              </div>
              <div className="flex-1">
                <div className="mt-[20px]">
                  <p className="text-[15px] leading-20 text-gray-700 font-semibold">
                    {t("The sum of")} €{formatNumber(order.PRICE, lang, true)}{" "}
                    {t("have been added to your credit balance.")}
                  </p>

                  <p className="text-[#DC6803] font-semibold mt-2">
                    {t("We wish you a lot of fun browsing.")}
                  </p>
                </div>
              </div>
            </div>
          </Link>
        </div>
      </div>
    );
  }

  if (order.ALTERNATIVE_SELECTED) {
    return (
      <div className="text-content px-[32px] pt-[16px]">
        <div className="border border-[#6CE9A6] rounded-[8px] px-[16px] pb-[16px]">
          <div className="flex gap-[16px]">
            <div className="mt-[20px]">
              <CompletedIcon />
            </div>
            <div className="flex-1">
              <div className="mt-[20px]">
                <p className="text-[15px] leading-20 text-[#344054] font-semibold">
                  {order.PRODUCT} {t("confirmed as an alternative")}
                </p>

                <p className="text-[#369F17] font-semibold mt-2">
                  {t(
                    "Thank you for your feedback. We will proceed with your order.",
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (alternatives?.length && showAlternatives) {
    return (
      <div className="text-content px-[32px] pt-[16px]">
        <div className="border border-[#FEC84B] rounded-[8px] px-[16px] pb-[16px]">
          <CustomCollapse
            ghost
            activeKey={collapseOpen ? ["text-approval"] : []}
            onChange={(e) => setCollapseOpen(e?.includes("text-approval"))}
          >
            <Collapse.Panel
              showArrow={false}
              extra={
                <ChevronUpIcon
                  className={clsx("h-[16px] w-[16px] transition-all rotate-0", {
                    "!rotate-180": !collapseOpen,
                  })}
                />
              }
              key={"text-approval"}
              header={
                <div className="flex gap-[16px]">
                  <div className="mt-[20px]">
                    <InfoIcon />
                  </div>
                  <div className="flex-1">
                    <div className="mt-[20px]">
                      <p className="text-[15px] leading-20 text-gray-700 font-semibold">
                        {t("Choose alternative")}
                      </p>

                      <p className="text-[#DC6803] font-semibold mt-2">
                        {t("Which option do you prefer?")}
                      </p>
                    </div>
                  </div>
                </div>
              }
            >
              <div className="px-[40px]">
                <div className="text-14">
                  {t(
                    "Our Linkfinder Ai has provided you with alternative suggestions. Please confirm one of these options. If neither is suitable, feel free to request another alternative or cancel the order.",
                  )}
                </div>

                <div
                  className={clsx(
                    "mt-[8px] grid grid-cols-2 gap-x-[10px] gap-y-[8px]",
                    {
                      "!grid-cols-3": isXXL,
                    },
                  )}
                >
                  {alternatives
                    ?.slice(0, showMoreAlternatives ? 6 : isXXL ? 3 : 4)
                    ?.map((p, i) => (
                      <div
                        key={p.ID}
                        className={clsx(
                          "cursor-pointer relative border border-[#EEF0F3] transition-all hover:border-[#FEC84B] p-[16px] rounded-[8px] flex flex-col gap-[16px]",
                          {
                            "!border-[#FEC84B]":
                              selectedAlternative.DOMAIN === p.DOMAIN,
                          },
                        )}
                        onClick={handleAlternativeClick(p)}
                      >
                        <Checkbox
                          checked={selectedAlternative.DOMAIN === p.DOMAIN}
                          className="absolute top-[16px] right-[16px]"
                        />

                        <div className="text-14 font-semibold leading-24">
                          {i + 1}. Alternative
                        </div>

                        <div className="grid grid-cols-2 gap-y-[8px] gap-x-[16px] text-12 leading-[16px]">
                          <div className="font-semibold mb-[8px] col-span-2">
                            {p.DOMAIN}
                          </div>

                          <div className="flex items-center justify-between">
                            <span className="font-semibold">DR:</span>
                            <span>{p.DR}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="font-semibold">DA:</span>
                            <span>{p.DA}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="font-semibold">SI:</span>
                            <span>{p.SI}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="font-semibold tracking-[-0.4px]">
                              Traffic:
                            </span>
                            <span>
                              {p.TRAFFIC > 1000000
                                ? formatBillionMillion(p.TRAFFIC)
                                : formatNumber(p.TRAFFIC, lang)}
                            </span>
                          </div>
                        </div>

                        <div className="text-14 font-bold leading-24">
                          {formatNumber(
                            applyDiscount(
                              applyDiscount(
                                +p.PRICE,
                                customer.CUSTOMER_DISCOUNT,
                                isCustomerDiscount(customer),
                              ),
                              p.SALE,
                            ),
                            lang,
                            true,
                          )}{" "}
                          €{" "}
                          <span className="text-10">
                            {getPriceDifference(
                              order.PRICE,
                              applyDiscount(
                                applyDiscount(
                                  +p.PRICE,
                                  customer.CUSTOMER_DISCOUNT,
                                  isCustomerDiscount(customer),
                                ),
                                p.SALE,
                              ),
                              lang,
                              true,
                            )}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>

                <div className="mt-[8px] py-[16px] flex items-center gap-[16px]">
                  <Button
                    loading={selectingAlternatives}
                    onClick={() => {
                      if (!selectingAlternatives)
                        setSelectingAlternatives(true);
                    }}
                    disabled={!!!selectedAlternative?.DOMAIN}
                    className={clsx(
                      "h-[45px] w-[200px] !border-[#4BC34B] rounded-[8px] flex items-center !text-[#4BC34B] font-semibold gap-[4px]",
                      {
                        "opacity-60": !!!selectedAlternative?.DOMAIN,
                      },
                    )}
                  >
                    {t("Place order")}
                  </Button>
                  <Button
                    type="text"
                    className={clsx(
                      "h-[45px] !py-0 !px-[20px] border-0 rounded-[8px] flex items-center !text-content font-normal gap-[4px]",
                      { "opacity-60": showMoreAlternatives },
                    )}
                    disabled={showMoreAlternatives}
                    onClick={() => setShowMoreAlternatives(true)}
                  >
                    <ContinueIcon className="!stroke-[1px]" />
                    {t("Suggest more")}
                  </Button>
                </div>

                <Button
                  className="h-[45px] w-min !p-0 border-0 rounded-[8px] flex items-center !text-content font-normal gap-[4px]"
                  onClick={() => {
                    setShowAlternatives(false);
                    setUseBalance(false);
                    setSelectedAlternative({} as IRecommendedProduct);
                  }}
                >
                  <ArrowLeftCircleIcon className="h-[19px] w-[19px] !stroke-[1px]" />
                  {t("back")}
                </Button>
              </div>
            </Collapse.Panel>
          </CustomCollapse>
        </div>
      </div>
    );
  }

  if (showComparision && selectedAlternative !== null) {
    return (
      <div className="text-content px-[32px] pt-[16px]">
        <div className="border border-[#FEC84B] rounded-[8px] px-[16px] pb-[16px]">
          <CustomCollapse
            ghost
            activeKey={collapseOpen ? ["text-approval"] : []}
            onChange={(e) => setCollapseOpen(e?.includes("text-approval"))}
          >
            <Collapse.Panel
              showArrow={false}
              extra={
                <ChevronUpIcon
                  className={clsx("h-[16px] w-[16px] transition-all rotate-0", {
                    "!rotate-180": !collapseOpen,
                  })}
                />
              }
              key={"text-approval"}
              header={
                <div className="flex gap-[16px]">
                  <div className="mt-[20px]">
                    <InfoIcon />
                  </div>
                  <div className="flex-1">
                    <div className="mt-[20px]">
                      <p className="text-[15px] leading-20 text-gray-700 font-semibold">
                        {t("Confirm alternative")}
                      </p>

                      <p className="text-[#DC6803] font-semibold mt-2">
                        {t("Which option do you prefer?")}
                      </p>
                    </div>
                  </div>
                </div>
              }
            >
              <div className="px-[40px]">
                <div className="text-14">
                  {t(
                    "You've selected an alternative. Please confirm your choice. Alternatively, you can go back or cancel the order.",
                  )}
                </div>

                <div
                  className={clsx(
                    "mt-[24px] grid grid-cols-2 gap-x-[10px] gap-y-[8px]",
                  )}
                >
                  {/* Original site */}
                  <div
                    className={clsx(
                      "cursor-pointer relative border border-[#EEF0F3] transition-all hover:border-[#FEC84B] p-[16px] rounded-[8px] flex flex-col gap-[16px]",
                    )}
                  >
                    <div className="text-14 font-semibold leading-24">
                      {t("Original site")}
                    </div>

                    <div className="grid grid-cols-2 gap-y-[8px] gap-x-[16px] text-12 leading-[16px]">
                      <div className="font-semibold mb-[8px] col-span-2">
                        {currentProduct?.DOMAIN}
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="font-semibold">DR:</span>
                        <span>{currentProduct?.DR}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">DA:</span>
                        <span>{currentProduct?.DA}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">SI:</span>
                        <span>{currentProduct?.SI}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold tracking-[-0.4px]">
                          Traffic:
                        </span>
                        <span>
                          {currentProduct?.TRAFFIC > 1000000
                            ? formatBillionMillion(currentProduct?.TRAFFIC)
                            : formatNumber(currentProduct?.TRAFFIC, lang)}
                        </span>
                      </div>
                    </div>

                    <div className="text-14 font-bold leading-24">
                      {formatNumber(order?.PRICE, lang, true)} €
                    </div>
                  </div>

                  {/* New choice */}
                  <div
                    className={clsx(
                      "cursor-pointer relative border border-[#EEF0F3] transition-all hover:border-[#FEC84B] p-[16px] rounded-[8px] flex flex-col gap-[16px]",
                    )}
                  >
                    <Checkbox
                      checked={true}
                      className="absolute top-[16px] right-[16px]"
                    />

                    <div className="text-14 font-semibold leading-24">
                      {t("Your choice2")}
                    </div>

                    <div className="grid grid-cols-2 gap-y-[8px] gap-x-[16px] text-12 leading-[16px]">
                      <div className="font-semibold mb-[8px] col-span-2">
                        {selectedAlternative.DOMAIN}
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="font-semibold">DR:</span>
                        <span>{selectedAlternative.DR}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">DA:</span>
                        <span>{selectedAlternative.DA}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">SI:</span>
                        <span>{selectedAlternative.SI}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold tracking-[-0.4px]">
                          Traffic:
                        </span>
                        <span>
                          {selectedAlternative.TRAFFIC > 1000000
                            ? formatBillionMillion(selectedAlternative.TRAFFIC)
                            : formatNumber(selectedAlternative.TRAFFIC, lang)}
                        </span>
                      </div>
                    </div>

                    <div className="text-14 font-bold leading-24">
                      {formatNumber(
                        applyDiscount(
                          applyDiscount(
                            +selectedAlternative.PRICE,
                            customer.CUSTOMER_DISCOUNT,
                            isCustomerDiscount(customer),
                          ),
                          selectedAlternative.SALE,
                        ),
                        lang,
                        true,
                      )}{" "}
                      €{" "}
                      <span className="text-10">
                        {getPriceDifference(
                          order.PRICE,
                          applyDiscount(
                            applyDiscount(
                              +selectedAlternative.PRICE,
                              customer.CUSTOMER_DISCOUNT,
                              isCustomerDiscount(customer),
                            ),
                            selectedAlternative.SALE,
                          ),
                          lang,
                          true,
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {+order.PRICE <
                +applyDiscount(
                  applyDiscount(
                    +selectedAlternative.PRICE,
                    customer.CUSTOMER_DISCOUNT,
                    isCustomerDiscount(customer),
                  ),
                  selectedAlternative.SALE,
                ) ? (
                  <div
                    className="flex items-center gap-2 mt-[12px] mb-[8px] cursor-pointer"
                    onClick={() => setUseBalance((curr) => !curr)}
                  >
                    <Checkbox
                      checked={useBalance}
                      onChange={(e) => setUseBalance(e.target.checked)}
                    />
                    <span>Redeem Balance</span>
                  </div>
                ) : (
                  <div className="py-[10px]"></div>
                )}

                <div className="pt-[8px] pb-[16px] flex items-center gap-[16px]">
                  <Button
                    loading={selectingAlternatives}
                    onClick={() => {
                      if (!selectingAlternatives)
                        setSelectingAlternatives(true);
                    }}
                    disabled={!!!selectedAlternative?.DOMAIN}
                    className={clsx(
                      "h-[45px] w-[200px] !border-[#4BC34B] rounded-[8px] flex items-center !text-[#4BC34B] font-semibold gap-[4px]",
                      { "opacity-60": showMoreAlternatives },
                    )}
                  >
                    {t("Place order")}
                  </Button>
                  <Button
                    type="text"
                    className={clsx(
                      "h-[45px] !py-0 !px-[20px] border-0 rounded-[8px] flex items-center !text-content font-normal gap-[4px]",
                    )}
                    onClick={() => {
                      setShowComparision(false);
                      setUseBalance(false);
                      setSelectedAlternative({} as IRecommendedProduct);
                    }}
                  >
                    <ArrowLeftCircleIcon className="h-[19px] w-[19px] !stroke-[1px] " />
                    {t("back")}
                  </Button>
                  {/* <Button
                    type="text"
                    className="h-[45px] w-full !p-0 border-0 rounded-[8px] flex items-center !text-content font-normal gap-[4px]"
                    onClick={() => onCancel("PUBLISHER_NOT_RESPONDING")}
                  >
                    <XCircledIcon className="h-[19px] w-[19px] !stroke-[1px]" />
                    {t("Cancel Order")}
                  </Button> */}
                </div>
              </div>
            </Collapse.Panel>
          </CustomCollapse>
        </div>
      </div>
    );
  }

  return (
    <div className="text-content px-[32px] pt-[16px]">
      <div className="border border-[#FEC84B] rounded-[8px] px-[16px] pb-[16px]">
        <CustomCollapse
          ghost
          activeKey={collapseOpen ? ["text-approval"] : []}
          onChange={(e) => setCollapseOpen(e?.includes("text-approval"))}
        >
          <Collapse.Panel
            showArrow={false}
            extra={
              <ChevronUpIcon
                className={clsx("h-[16px] w-[16px] transition-all rotate-0", {
                  "!rotate-180": collapseOpen,
                })}
              />
            }
            key={"text-approval"}
            header={
              <div className="flex gap-[16px]">
                <div className="mt-[20px]">
                  <InfoIcon />
                </div>
                <div className="flex-1">
                  <div className="mt-[20px]">
                    <p className="text-[15px] leading-20 text-gray-700 font-semibold">
                      {t(content?.[type]?.title)}
                    </p>

                    <p className="text-[#DC6803] font-semibold mt-2">
                      {t("Decide on the next steps")}
                    </p>
                  </div>
                </div>
              </div>
            }
          >
            {!findingAlternatives ? (
              <div className="px-[40px]">
                <div className="text-14">
                  {t(content?.[type]?.descriptionKey1)}
                  <br />
                  <br />
                  {t(content?.[type]?.descriptionKey2)}
                  {content?.[type]?.descriptionKey3 && (
                    <>
                      <br />
                      <br />
                      {t(content?.[type]?.descriptionKey3)}
                    </>
                  )}
                </div>

                {showKeywordInput ? (
                  <>
                    <div className="mt-[16px] text-14 text-[#B54708]">
                      {t(keywordInputError)}
                    </div>
                    <div className="mt-[12px] pb-[16px] grid grid-cols-3 gap-[16px]">
                      <Input
                        readOnly={findingAlternatives}
                        value={keywordInput}
                        onChange={(e) => setKeywordInput(e.target.value)}
                        className="col-span-2 px-[20px] h-[44px] rounded-[8px] border-[#CCCCCC] text-14 text-content"
                        placeholder={t("Enter Keyword")}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleSearchClick();
                          }
                        }}
                      />
                      <Button
                        $color="#F5F8FA"
                        loading={findingAlternatives}
                        className="h-[45px] w-full border-0 rounded-[8px] flex items-center !text-content font-semibold gap-[4px]"
                        onClick={handleSearchClick}
                      >
                        {t("Search")}
                      </Button>
                      <Button
                        className="h-[45px] w-min !p-0 border-0 rounded-[8px] flex items-center !text-content font-normal gap-[4px]"
                        onClick={() => setShowKeywordInput(false)}
                      >
                        <ArrowLeftCircleIcon className="h-[19px] w-[19px] !stroke-[1px]" />
                        {t("back")}
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="my-[8px] py-[16px] grid grid-cols-2 gap-[16px]">
                      {type === "PUBLISHER_NOT_RESPONDING" ? (
                        <Button
                          $color="#F5F8FA"
                          className="h-[45px] w-full border-0 rounded-[8px] flex items-center !text-content font-semibold gap-[4px]"
                          onClick={() => setCollapseOpen(false)}
                        >
                          {t("Continue outreach")}
                          <ContinueIcon />
                        </Button>
                      ) : (
                        <Button
                          $color="#F5F8FA"
                          className="h-[45px] w-full border-0 rounded-[8px] flex items-center !text-content font-semibold gap-[4px]"
                          onClick={() => onCancel("PUBLISHER_REJECTED")}
                        >
                          {t("Cancel Order")}

                          <XCircledIcon />
                        </Button>
                      )}
                      <Button
                        $color="#F5F8FA"
                        className="h-[45px] w-full border-0 rounded-[8px] flex items-center !text-content font-semibold gap-[4px]"
                        onClick={() => setShowKeywordInput(true)}
                      >
                        {t("Request alternatives")}
                        <AlternativeIcon />
                      </Button>
                    </div>

                    <div>
                      <div className="text-[#344054] text-14 font-semibold mb-[4px]">
                        {t("Or choose your alternative")}:
                      </div>

                      <div className="pb-[16px] grid grid-cols-3 gap-[16px]">
                        <CustomAutoComplete
                          className="col-span-2 h-[44px] rounded-[8px] border-[#CCCCCC] text-14 text-content"
                          options={getSearchOptions()}
                          onSelect={(val) => {
                            setSearchText(val as string);
                            handleAlternativeSelect(val as string);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              handleChooseClick();
                            }
                          }}
                          value={searchText}
                          onSearch={(text) => {
                            setSearchText(text);
                            getSearchAutoComplete(text);
                          }}
                          placeholder="Domain"
                        />
                        <Button
                          $color="#F5F8FA"
                          className="h-[45px] w-full border-0 rounded-[8px] flex items-center !text-content font-semibold gap-[4px]"
                          onClick={handleChooseClick}
                        >
                          {t("Choose")}
                        </Button>
                      </div>
                    </div>
                    {type === "PUBLISHER_NOT_RESPONDING" && (
                      <Button
                        className="h-[45px] w-min !p-0 border-0 rounded-[8px] flex items-center !text-content font-normal gap-[4px]"
                        onClick={() => onCancel("PUBLISHER_NOT_RESPONDING")}
                      >
                        <XCircledIcon className="h-[19px] w-[19px] !stroke-[1px]" />
                        {t("Cancel Order")}
                      </Button>
                    )}
                  </>
                )}
              </div>
            ) : (
              <div className="px-[40px] h-[170px] text-content flex flex-col items-center justify-center">
                <LottieLoader secondary className="!w-[105px] !h-[84px]" />
                <div className="text-14">{t("Seeking alternatives")}</div>
                <div className="text-10 mt-[8px] mb-[4px]">Powered by</div>
                <LinkbrokerAIIcon />
              </div>
            )}
          </Collapse.Panel>
        </CustomCollapse>
      </div>
    </div>
  );
}

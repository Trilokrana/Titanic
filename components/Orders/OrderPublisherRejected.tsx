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
import { Checkbox, Collapse, Grid, message } from "antd";
import clsx from "clsx";
import Trans from "next-translate/Trans";
import { useTranslations,useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { useEffect, useState } from "react";
import styled from "styled-components";
import Button from "../Customized/Button";
import Input from "../Customized/Input";
import LottieLoader from "../Loader/LottieLoader";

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

export default function OrderPublisherRejected({
  order,
  onAction,
  onCancel,
}: {
  order: IOrderDetails;
  onAction: (data: IOrderDetails) => void;
  onCancel: (reason: string) => void;
}) {
  const isXXL = useBreakpoint().xxl;
  const { t, lang } = useTranslation("global");
  const { customer, refreshCustomer } = useShared();

  const [collapseOpen, setCollapseOpen] = useState(false);

  const [alternatives, setAlternatives] = useState<IRecommendedProduct[]>([]);
  const [findingAlternatives, setFindingAlternatives] = useState(false);
  const [selectingAlternatives, setSelectingAlternatives] = useState(false);
  const [showMoreAlternatives, setShowMoreAlternatives] = useState(false);
  const [showKeywordInput, setShowKeywordInput] = useState(false);
  const [keywordInputError, setKeywordInputError] = useState("");
  const [keywordInput, setKeywordInput] = useState("");
  const [selectedAlternative, setSelectedAlternative] =
    useState<IRecommendedProduct>({} as IRecommendedProduct);

  const handleFindAlternatives = async () => {
    await Axios.post("/api/v2/orders/suggest-alternatives", {
      orderId: order.ID,
      keyword: keywordInput,
    })
      .then((res) => {
        if (res.data?.PRODUCTS?.length) {
          setAlternatives(res.data?.PRODUCTS);
          onAction({
            ...order,
            ALTERNATIVES_LINKFINDER_ID: res.data?.ID,
            ALTERNATIVES_LINKFINDER_AT: res.data?.CREATED_AT,
          });
          message.success("Alternatives are ready!");
        } else {
          setKeywordInputError(
            "No matches found! Please try with a different keyword."
          );
        }
        setFindingAlternatives(false);
      })
      .catch(() => {
        setKeywordInputError(
          "No matches found! Please try with a different keyword."
        );
      });
    setFindingAlternatives(false);
  };

  const handleSelectAlternative = async () => {
    await Axios.post("/api/v2/orders/select-alternative", {
      orderId: order.ID,
      detailId: order.FULFILLMENTS?.[0]?.FULFILLMENT_ID,
      alternative: selectedAlternative.DOMAIN,
    })
      .then(async (res) => {
        if (res.data?.payment_needed === true) {
          // Load the Stripe library and create a Stripe instance
          const stripe = await loadStripe(res.data.publicKey);

          // Redirect the user to the Stripe checkout page with the session ID
          await stripe?.redirectToCheckout({ sessionId: res.data.sessionId });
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
      message.info("Please enter a keyword you want to get alternatives for!");
    }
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

  useEffect(() => {
    if (
      order.ALTERNATIVES_LINKFINDER_ID?.length &&
      !alternatives?.length &&
      !order.ALTERNATIVE_SELECTED &&
      collapseOpen
    ) {
      setFindingAlternatives(true);
    }
  }, [order.ALTERNATIVES_LINKFINDER_ID, collapseOpen]);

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
                    "Thank you for your feedback. We will proceed with your order."
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (alternatives?.length) {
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
                    "Our Linkfinder Ai has provided you with alternative suggestions. Please confirm one of these options. If neither is suitable, feel free to request another alternative or cancel the order."
                  )}
                </div>

                <div
                  className={clsx(
                    "mt-[8px] grid grid-cols-2 gap-x-[10px] gap-y-[8px]",
                    {
                      "!grid-cols-3": isXXL,
                    }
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
                          }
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

                        <div className="grid grid-cols-2 gap-y-[8px] gap-x-[24px] text-12 leading-[16px]">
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
                            <span className="font-semibold">Traffic:</span>
                            <span>{formatNumber(p.TRAFFIC, lang)}</span>
                          </div>
                        </div>

                        <div className="text-14 font-bold leading-24">
                          {formatNumber(
                            applyDiscount(
                              applyDiscount(
                                +p.PRICE,
                                customer.CUSTOMER_DISCOUNT,
                                isCustomerDiscount(customer)
                              ),
                              p.SALE
                            ),
                            lang,
                            true
                          )}{" "}
                          €{" "}
                          <span className="text-10">
                            {getPriceDifference(
                              order.PRICE,
                              applyDiscount(
                                applyDiscount(
                                  +p.PRICE,
                                  customer.CUSTOMER_DISCOUNT,
                                  isCustomerDiscount(customer)
                                ),
                                p.SALE
                              ),
                              lang,
                              true
                            )}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>

                <div className="mt-[8px] py-[16px] grid grid-cols-3 gap-[16px]">
                  <Button
                    loading={selectingAlternatives}
                    onClick={() => {
                      if (!selectingAlternatives)
                        setSelectingAlternatives(true);
                    }}
                    disabled={!!!selectedAlternative?.DOMAIN}
                    className={clsx(
                      "h-[45px] w-full !border-[#4BC34B] rounded-[8px] flex items-center !text-[#4BC34B] font-semibold gap-[4px]",
                      {
                        "opacity-60": !!!selectedAlternative?.DOMAIN,
                      }
                    )}
                  >
                    {t("Place order")}
                  </Button>
                  <Button
                    type="text"
                    className={clsx(
                      "h-[45px] w-full !p-0 border-0 rounded-[8px] flex items-center !text-content font-normal gap-[4px]",
                      { "opacity-60": showMoreAlternatives }
                    )}
                    disabled={showMoreAlternatives}
                    onClick={() => setShowMoreAlternatives(true)}
                  >
                    <ContinueIcon className="!stroke-[1px]" />
                    {t("Suggest more")}
                  </Button>
                  <Button
                    type="text"
                    className="h-[45px] w-full !p-0 border-0 rounded-[8px] flex items-center !text-content font-normal gap-[4px]"
                    onClick={() => onCancel("PUBLISHER_REJECTED")}
                  >
                    <XCircledIcon className="h-[19px] w-[19px] !stroke-[1px]" />
                    {t("Cancel Order")}
                  </Button>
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
                      {t("Publisher rejected the request")}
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
                  {t(
                    "A publisher might reject a request for reasons such as unsuitable content, changed policies, limited capacity, or quality requirements. We are looking for alternatives or can offer a refund."
                  )}
                  <br />
                  <br />
                  <Trans
                    ns="global"
                    i18nKey="If you would like to <0>request alternatives</0> or if you wish to <0>cancel the order,</0> you can do so here."
                    components={[<span className="font-semibold" />]}
                  />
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
                  <div className="mt-[8px] py-[16px] grid grid-cols-2 gap-[16px]">
                    <Button
                      $color="#F5F8FA"
                      className="h-[45px] w-full border-0 rounded-[8px] flex items-center !text-content font-semibold gap-[4px]"
                      onClick={() => onCancel("PUBLISHER_REJECTED")}
                    >
                      {t("Cancel Order")}

                      <XCircledIcon />
                    </Button>
                    <Button
                      $color="#F5F8FA"
                      className="h-[45px] w-full border-0 rounded-[8px] flex items-center !text-content font-semibold gap-[4px]"
                      onClick={() => setShowKeywordInput(true)}
                    >
                      {t("Request alternatives")}

                      <AlternativeIcon />
                    </Button>
                  </div>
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

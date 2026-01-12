"use client";

import Button from "@/components/Customized/Button";
import CheckButton from "@/components/Customized/CheckButton";
import { EmptyIllustration } from "@/components/Customized/Illustrations";
import {
  CopyIcon,
  ExclamationIcon,
  ExportIcon2,
  InfoCircleIcon2,
  TrashIcon,
} from "@/components/Icons";
import Badges from "@/components/Others/Badges";
import BasicMeta from "@/components/Others/BasicMeta";
import CartOrderSteps from "@/components/Others/CartOrderSteps";
import Show from "@/components/Others/Show";
import { useShared } from "@/context/SharedContext";
import { PaymentFee } from "@/data/fees.shared";
import { ICartItem } from "@/types/cart";
import Axios from "@/utils/axios";
import {
  formatNumber,
  getProductLink,
  getCartProductName,
} from "@/utils/functions";
import { Popover, Tooltip } from "antd";
import clsx from "clsx";
import { Link } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { Fragment, useEffect, useState } from "react";
import config from "@/utils/config";
import { useMessage } from "@/hooks/useMessage";

export default function CartPage() {
  const [checkoutLoading, setcheckoutLoading] = useState(false);
  const locale = useLocale();

  const router = useRouter();
  const t = useTranslations("Cart");
  const lang = useLocale();
  const { customer } = useShared();
  const { cart, updateCart, updateUseBalance, setCart } = useShared();
  const message = useMessage();

  const fetchCart = async () => {
    if (!customer?.ID) return;
    try {
      const res = await Axios.get("/api/v2/cart/get");
      // console.log("fetchCart res:", res);
      if (res.data?.data?.ID) {
        setCart(res.data.data);
      }
    } catch (error) {
      console.error("Error in fetchCart:", error);
    }
  };

  useEffect(() => {
    if (customer?.ID) {
      fetchCart();
    }
  }, [customer]);

  const toggleUseBalance = () => {
    updateUseBalance(!cart.USE_BALANCE);
  };

  const getTotal = (getTaxAmount = false) => {
    if (!cart.ITEMS?.length) return 0;

    if (!getTaxAmount) {
      return cart.TOTAL;
    } else {
      const tax = customer?.TAXABLE ? 19 : 0;
      let productTotal = cart.TOTAL + cart.PAYMENT_FEE;

      const taxValue = +(productTotal * (tax / 100)).toFixed(2);

      return taxValue;
    }
  };

  const hanldleUnextendContentClick = (item: ICartItem) => () => {
    updateCart("UPDATE", [{ ID: item.ID, EXTENDED_CONTENT: false }]);
  };

  const hanldleExtendContentClick = (item: ICartItem) => () => {
    updateCart("UPDATE", [
      { ID: item.ID, EXTENDED_CONTENT: !item.EXTENDED_CONTENT },
    ]);
  };

  const hanldleExplicitContentClick = (item: ICartItem) => () => {
    updateCart("UPDATE", [
      { ID: item.ID, EXPLICIT_CONTENT: !item.EXPLICIT_CONTENT },
    ]);
  };

  const hanldleTextApprovalClick = (item: ICartItem) => () => {
    updateCart("UPDATE", [{ ID: item.ID, TEXT_APPROVAL: !item.TEXT_APPROVAL }]);
  };

  const handleRemoveItem = (item: ICartItem) => () => {
    updateCart("REMOVE", [
      item.IS_OT_PRODUCT
        ? { OT_PRODUCT_ID: item.OT_PRODUCT_ID }
        : { ID: item.ID },
    ]);
  };

  const handleAddMoreItem = (item: ICartItem) => () => {
    updateCart("ADD", [
      item.IS_OT_PRODUCT
        ? { OT_PRODUCT_ID: item.OT_PRODUCT_ID }
        : {
            PRODUCT: item.PRODUCT,
            TEXT_APPROVAL: item.TEXT_APPROVAL,
            EXTENDED_CONTENT: item.EXTENDED_CONTENT,
          },
    ]);
  };

  const handleCheckoutClick = () => setcheckoutLoading(true);

  const hanldleTrafficAddOnClick =
    (item: ICartItem, IMPRESSIONS: number) => () => {
      updateCart("UPDATE", [{ ID: item.ID, PR_IMPRESSIONS: IMPRESSIONS }]);
    };

  const handleCheckout = async () => {
    if (cart.TOTAL > 0) {
      try {
        const res = await Axios.post("/api/v2/cart/checkout", {
          customer_id: customer.ID,
          cancelPath: `/cart`,
        });

        if (res.data?.sessionUrl) {
          let { sessionId, event, sessionUrl } = res.data;
          // @ts-ignore
          gtag("event", "begin_checkout", event);

          if (!sessionUrl) {
            console.error(
              "Checkout URL not provided by API. Please ensure backend returns session.url"
            );
            message.error(t("UnableToInitializeCheckout"));
            setcheckoutLoading(false);
            return;
          }

          const checkoutUrl = sessionUrl;

          // Redirect to Stripe Checkout using the session URL
          window.location.href = checkoutUrl;
        }
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message ||
          error.message ||
          "SOMETHING_WENT_WRONG";
        message.error(t(errorMessage));
        setcheckoutLoading(false);
      }
    } else {
      const redirectUrl = `/orders?payment=success&customer_id=${customer.ID}&cart_id=${cart.ID}&session_id=SKIP-SESSION`;

      router.push(redirectUrl);
    }
  };

  useEffect(() => {
    if (checkoutLoading) {
      handleCheckout();
    }
  }, [checkoutLoading]);

  return (
    <>
      <BasicMeta title={t("title")} />
      <div className="grid grid-cols-12 gap-[36px]">
        <div className="col-span-8 flex flex-col gap-[40px]">
          <CartOrderSteps />
          <div className="flex flex-col gap-[40px]">
            {cart.ITEMS?.length ? (
              [...cart?.ITEMS]
                // @ts-ignore
                .sort((a, b) => new Date(b.CREATED_AT) - new Date(a.CREATED_AT))
                .map((item, index) => (
                  <div key={item.ID} className="bg-white rounded-[8px]">
                    <div className="h-[80px] px-[24px] flex items-center justify-between">
                      <div className="flex items-center gap-[18px]">
                        <Link
                          href={`${getProductLink(item)}?backUrl=${encodeURIComponent("/cart")}`}
                        >
                          <Button
                            icon={<ExportIcon2 className="h-[20px] w-[20px]" />}
                            className="h-[40px] w-[40px] min-w-[40px]"
                          />
                        </Link>
                        <div className="text-content text-16 font-semibold flex gap-2">
                          <div>{index + 1}.</div>
                          <div className="flex flex-col">
                            <div className="flex gap-2 items-center">
                              <div>
                                <Link
                                  href={`${getProductLink(item)}?backUrl=${encodeURIComponent("/cart")}`}
                                  className="flex flex-col"
                                >
                                  <span className="text-primary">
                                    {getCartProductName(item)}
                                  </span>
                                </Link>
                              </div>
                              <Show
                                IF={
                                  !!item?.LINK_PROFILES &&
                                  item?.LINK_PROFILES?.length > 0
                                }
                              >
                                <Popover
                                  placement="top"
                                  overlayClassName="ant-popover-dark"
                                  content={
                                    <div className="text-center text-[#475467] max-w-[300px]">
                                      {t("existingBacklinkTitle")}
                                      <br /> {t("existingBacklinkSubtitle")}
                                      <br />
                                      <span className="font-bold">
                                        {item.LINK_PROFILES?.join(", ")}
                                      </span>
                                    </div>
                                  }
                                >
                                  <div className="h-[20px] w-[20px] rounded-full flex items-center justify-center bg-[#e6f4ff]">
                                    <ExclamationIcon className="h-[14px] w-[14px] stroke-[#0958d9] stroke-[1px]" />
                                  </div>
                                </Popover>
                              </Show>
                              <Show IF={item.LINK_TYPE == "NOFOLLOW"}>
                                <Badges badge="NOFOLLOW" />
                              </Show>
                              <Show
                                IF={
                                  !!item?.PR_PRODUCT_ID &&
                                  !!item?.PR_HOMEPAGE_FEATURED
                                }
                              >
                                <Badges badge="PR_HOMEPAGE_FEATURED" />
                              </Show>

                              <Show
                                IF={
                                  !!item?.PR_PRODUCT_ID &&
                                  item?.PR_TAGLINE_1 === "24_Hours_Homepage"
                                }
                              >
                                <Badges badge="24H" />
                              </Show>

                              <Show
                                IF={
                                  (!!item?.PR_PRODUCT_ID &&
                                    item?.PR_TAGLINE_1 ===
                                      "2000_Article_Views") ||
                                  item?.PR_TAGLINE_1 === "4000_Article_Views"
                                }
                              >
                                <Badges badge="VIEWS" />
                              </Show>

                              <Show
                                IF={
                                  !!item?.PR_PRODUCT_ID &&
                                  item?.PR_TAGLINE_1 ===
                                    "500000_Impressions_Homepage_Relevant"
                                }
                              >
                                <Badges badge="IMPRESSIONS" />
                              </Show>
                            </div>
                            <div className="flex justify-start">
                              <Show IF={!!item.PR_PRODUCT_ID}>
                                <span className="text-12 font-normal whitespace-nowrap">
                                  {t("labelDigitalPR")}
                                </span>
                              </Show>

                              <Show IF={!!item.EXPLICIT_CONTENT}>
                                <span className="text-12 font-normal whitespace-nowrap">
                                  {t("labelSpecialTopics")}
                                </span>
                              </Show>
                              <Show
                                IF={
                                  !!!item.EXPLICIT_CONTENT &&
                                  !!!item.PR_PRODUCT_ID &&
                                  !!item.PRODUCT
                                }
                              >
                                <span className="text-12 font-normal whitespace-nowrap">
                                  {t("labelStandardContentlink")}
                                </span>
                              </Show>
                              <Show IF={item.OT_PRODUCT_TYPE == "LINK_PACKAGE"}>
                                <span className="text-12 font-normal whitespace-nowrap">
                                  {t("labelLinkPackage")}
                                </span>
                              </Show>

                              <Show IF={item.OT_PRODUCT_TYPE == "FORUMLINKS"}>
                                <span className="text-12 font-normal whitespace-nowrap">
                                  {t("labelForumlinks")}
                                </span>
                              </Show>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-[10px]">
                        <div className="font-semibold text-14 leading-20">
                          {item.PRICE} €
                        </div>
                        <Show
                          IF={
                            !!(
                              item?.PRODUCT_NOTE_GERMAN &&
                              item?.PRODUCT_NOTE_ENGLISH
                            )
                          }
                        >
                          <Tooltip
                            title={
                              <div className="text-12 leading-18">
                                <ul className="list-disc list-inside">
                                  {lang === "de"
                                    ? item.PRODUCT_NOTE_GERMAN?.map(
                                        (o: string) => <li>{o}</li>
                                      )
                                    : item.PRODUCT_NOTE_ENGLISH?.map(
                                        (o: string) => <li>{o}</li>
                                      )}
                                </ul>
                              </div>
                            }
                            placement="bottomRight"
                            color="#475467"
                            styles={{
                              body: {
                                padding: "8px 12px",
                                color: "#FFFFFF",
                              },
                            }}
                          >
                            <Button
                              icon={
                                <InfoCircleIcon2 className="h-[24px] w-[24px] text-content" />
                              }
                              className="h-[40px] w-[40px] min-w-[40px]"
                            />
                          </Tooltip>
                        </Show>

                        <Button
                          icon={
                            <CopyIcon className="h-[24px] w-[24px] text-content" />
                          }
                          onClick={handleAddMoreItem(item)}
                          className="h-[40px] w-[40px] min-w-[40px]"
                        />
                        <Button
                          icon={
                            <TrashIcon className="h-[20px] w-[20px] stroke-[#B54708]" />
                          }
                          onClick={handleRemoveItem(item)}
                          className="h-[40px] w-[40px] min-w-[40px]"
                        />
                      </div>
                    </div>

                    {item.IS_OT_PRODUCT ? (
                      <></>
                    ) : (
                      <>
                        <div className="w-full border-t border-[#E9EBEF]"></div>

                        {/* For PR products only*/}
                        <Show IF={!!item?.PR_PRODUCT_ID}>
                          <div className="px-[26px] py-[20px]">
                            <span className="text-content text-14 font-semibold">
                              {t("trafficAddonsTitle")}
                            </span>

                            <div className="mt-[26px] grid gap-[24px]">
                              <CheckButton
                                checked={item.PR_IMPRESSIONS === 35}
                                label={
                                  <div>
                                    <div>{t("bannerCampaign35")}</div>
                                    <div className="text-12 font-normal">
                                      {t("trafficAddonsNote")}
                                    </div>
                                  </div>
                                }
                                onClick={hanldleTrafficAddOnClick(item, 35)}
                                extra={
                                  <span className="text-14 text-content font-semibold whitespace-nowrap">
                                    + 4,590€
                                  </span>
                                }
                                alignTop={true}
                              />

                              <CheckButton
                                checked={item.PR_IMPRESSIONS === 70}
                                label={
                                  <div>
                                    <div>{t("bannerCampaign70")}</div>
                                    <div className="text-12 font-normal">
                                      {t("trafficAddonsNote")}
                                    </div>
                                  </div>
                                }
                                onClick={hanldleTrafficAddOnClick(item, 70)}
                                extra={
                                  <span className="text-14 text-content font-semibold whitespace-nowrap">
                                    + 7,590€
                                  </span>
                                }
                                alignTop={true}
                              />

                              <CheckButton
                                checked={item.PR_IMPRESSIONS === 100}
                                label={
                                  <div>
                                    <div>{t("bannerCampaign100")}</div>
                                    <div className="text-12 font-normal">
                                      {t("trafficAddonsNote")}
                                    </div>
                                  </div>
                                }
                                onClick={hanldleTrafficAddOnClick(item, 100)}
                                extra={
                                  <span className="text-14 text-content font-semibold whitespace-nowrap">
                                    + 9,990€
                                  </span>
                                }
                                alignTop={true}
                              />
                            </div>
                          </div>
                        </Show>
                        {/* For other products */}
                        <Show IF={!!!item?.PR_PRODUCT_ID}>
                          <div className="px-[26px] py-[20px]">
                            <span className="text-content text-14 font-semibold">
                              {t("textConfigTitle")}
                            </span>

                            <div className="mt-[26px] grid gap-[24px]">
                              <CheckButton
                                checked={item.EXTENDED_CONTENT}
                                label={t("optionExtendedText")}
                                onClick={hanldleExtendContentClick(item)}
                                extra={
                                  <span className="text-14 text-content font-semibold">
                                    + 50€
                                  </span>
                                }
                              />

                              <CheckButton
                                checked={item.TEXT_APPROVAL}
                                label={t("optionReceiveContent")}
                                onClick={hanldleTextApprovalClick(item)}
                                extra={
                                  <span className="text-14 text-content font-semibold">
                                    + 50€
                                  </span>
                                }
                              />

                              {!!item.EXPLICIT_PRICE &&
                                item.EXPLICIT_CONTENT_AVAILABLE === "YES" && (
                                  <CheckButton
                                    checked={item.EXPLICIT_CONTENT}
                                    label={
                                      <div>
                                        <div>{t("optionSpecialTopics")}</div>
                                        <div className="text-12 font-normal">
                                          {t("specialTopicsDescription")}
                                        </div>
                                      </div>
                                    }
                                    onClick={hanldleExplicitContentClick(item)}
                                    extra={
                                      <div className="flex gap-2">
                                        <Show
                                          IF={
                                            !!item.EXPLICIT_PRICE_ORIGINAL &&
                                            item.EXPLICIT_PRICE_ORIGINAL >
                                              item.EXPLICIT_PRICE
                                          }
                                        >
                                          <span className="text-14 text-content whitespace-nowrap line-through">
                                            +{" "}
                                            {formatNumber(
                                              // @ts-ignore
                                              item.EXPLICIT_PRICE_ORIGINAL -
                                                item.PRICE,
                                              lang
                                            )}
                                            €
                                          </span>
                                        </Show>
                                        <span className="text-14 text-content font-semibold whitespace-nowrap">
                                          +{" "}
                                          {formatNumber(
                                            item.EXPLICIT_PRICE - item.PRICE,
                                            lang
                                          )}
                                          €
                                        </span>
                                      </div>
                                    }
                                    alignTop={true}
                                  />
                                )}
                            </div>
                          </div>
                        </Show>
                      </>
                    )}
                  </div>
                ))
            ) : (
              <div className="bg-white rounded-[8px] min-h-[550px] flex items-center justify-center flex-col">
                <EmptyIllustration className="w-[160px]" />
                <div className="text-20 leading-[58px] text-primary font-semibold">
                  {t("emptyTitle")}
                </div>
                <div className="text-14 text-content leading-24 max-w-[390px] text-center">
                  {t("emptySubtitle")}
                </div>
                <div className="mt-[35px] w-full flex justify-center gap-[18px] px-[100px]">
                  <Link href="/dashboard" className="flex-1">
                    <Button
                      $color="#F0F4F8"
                      className="!h-[40px] text-content text-14 w-full flex-1 border-0 !font-semibold"
                    >
                      {t("ctaDashboard")}
                    </Button>
                  </Link>
                  <Link href="/backlinks" className="flex-1">
                    <Button
                      type="primary"
                      $color="#369F17"
                      className="!h-[40px] text-14 w-full flex-1 !font-semibold"
                    >
                      {t("ctaBacklinks")}
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="col-span-4 flex flex-col gap-[32px]">
          <div className="bg-white rounded-[8px]">
            <div className="h-[64px] px-[24px] flex items-center justify-between">
              <div className="text-content text-16 font-semibold">
                {t("summaryTitle")}
              </div>
            </div>

            <div className="w-full border-t border-[#E9EBEF]"></div>

            <div className="p-[24px]">
              {cart?.ITEMS?.length ? (
                <>
                  <div className="grid gap-[14px]">
                    {cart.ITEMS.sort(
                      // @ts-ignore
                      (a, b) => new Date(b.CREATED_AT) - new Date(a.CREATED_AT)
                    ).map((item) => (
                      <Fragment key={item.ID}>
                        <div className="text-dark1 gap-2">
                          <div
                            className={clsx(
                              "text-14 whitespace-nowrap leading-22 flex justify-between",
                              {
                                "":
                                  item.DISCOUNT_VALUE < 1 &&
                                  item.EXTRAS_PRICE === 0,
                              }
                            )}
                          >
                            <span>{getCartProductName(item)}</span>
                            {/* <span className="font-semibold">
                              {formatNumber(
                                item.EXPLICIT_CONTENT
                                  ? (item.EXPLICIT_PRICE ?? 0) -
                                      ((item.EXPLICIT_PRICE ?? 0) -
                                        item.ORIGINAL_PRICE)
                                  : item.PRICE,
                                lang,
                                true
                              )}{" "}
                              €
                            </span> */}

                            <span className="font-semibold">
                              {formatNumber(item.PRICE, lang, true)} €
                            </span>
                          </div>

                          <Show
                            IF={
                              !!!item.EXPLICIT_CONTENT &&
                              !!!item.PR_PRODUCT_ID &&
                              !!item.PRODUCT
                            }
                          >
                            <span className="text-12 text-[#BEBEBE] leading-18 flex justify-between whitespace-nowrap">
                              {t("labelStandardContentlink")}
                            </span>
                          </Show>

                          <Show IF={item.OT_PRODUCT_TYPE == "LINK_PACKAGE"}>
                            <span className="text-12 text-[#BEBEBE] leading-18 flex justify-between whitespace-nowrap">
                              {t("labelLinkPackage")}
                            </span>
                          </Show>

                          <Show IF={item.OT_PRODUCT_TYPE == "FORUMLINKS"}>
                            <span className="text-12 text-[#BEBEBE] leading-18 flex justify-between whitespace-nowrap">
                              {t("labelForumlinks")}
                            </span>
                          </Show>

                          <Show IF={!!item.EXPLICIT_CONTENT}>
                            <span className="text-12 text-[#BEBEBE] leading-18 flex justify-between whitespace-nowrap">
                              {t("labelSpecialTopics")}
                            </span>
                          </Show>

                          <Show IF={!!item.PR_PRODUCT_ID}>
                            <span className="text-12 text-[#BEBEBE] leading-18 flex justify-between whitespace-nowrap">
                              {t("labelDigitalPR")}
                            </span>
                          </Show>

                          <div
                            className={clsx(
                              "text-12 leading-18 flex justify-between",
                              {
                                hidden: item.DISCOUNT_VALUE < 1,
                              }
                            )}
                          >
                            <span>{t("labelBasePrice")}</span>
                            {/* <span className="line-through">
                              {formatNumber(
                                item.EXPLICIT_CONTENT
                                  ? (item.EXPLICIT_PRICE_ORIGINAL ??
                                      item.ORIGINAL_PRICE) -
                                      ((item.EXPLICIT_PRICE ?? 0) -
                                        item.ORIGINAL_PRICE)
                                  : item.ORIGINAL_PRICE,
                                lang,
                                true
                              )}{" "}
                              €
                            </span> */}
                            <span className="line-through">
                              {formatNumber(item.ORIGINAL_PRICE, lang, true)} €
                            </span>
                          </div>

                          <div
                            className={clsx(
                              "mb-[8px] text-12 leading-18 flex justify-between",
                              {
                                hidden: !item.EXTENDED_CONTENT,
                              }
                            )}
                          >
                            <span>{t("labelText1400")}</span>
                            <span>50,00 €</span>
                          </div>
                          <div
                            className={clsx(
                              "mb-[8px] text-12 leading-18 flex justify-between",
                              {
                                hidden: !item.TEXT_APPROVAL,
                              }
                            )}
                          >
                            <span>{t("labelAdditionalApproval")}</span>
                            <span>50,00 €</span>
                          </div>

                          {/* For PR products only */}
                          <div
                            className={clsx(
                              "mb-[4px] text-12 leading-18 flex justify-between",
                              {
                                hidden: !!!item.PR_IMPRESSIONS,
                              }
                            )}
                          >
                            {item.PR_IMPRESSIONS === 35 ? (
                              <>
                                <span>{t("labelImpressions35")}</span>
                                <span>4,590 €</span>
                              </>
                            ) : item.PR_IMPRESSIONS === 70 ? (
                              <>
                                <span>{t("labelImpressions70")}</span>
                                <span>7,590 €</span>
                              </>
                            ) : item.PR_IMPRESSIONS === 100 ? (
                              <>
                                <span>{t("labelImpressions100")}</span>
                                <span>9,990 €</span>
                              </>
                            ) : (
                              <></>
                            )}
                          </div>

                          <div
                            className={clsx(
                              " text-12 leading-18 flex justify-between",
                              {
                                hidden: !item.EXPLICIT_CONTENT,
                              }
                            )}
                          >
                            <span>{t("optionSpecialTopics")}</span>
                            <span>
                              {formatNumber(
                                !!item.EXPLICIT_PRICE
                                  ? item.EXPLICIT_PRICE - item.PRICE
                                  : 0,
                                lang
                              )}
                              €
                            </span>
                          </div>
                        </div>
                        <div className="w-full border-t border-[#E9EBEF]"></div>
                      </Fragment>
                    ))}
                  </div>

                  {/* <div className="mt-[10px] w-full border-t border-[#E9EBEF]"></div> */}

                  <div
                    className={clsx("mt-[10px]", {
                      hidden: (customer?.BALANCE ?? 0) === 0,
                    })}
                  >
                    <CheckButton
                      size="small"
                      label={t("redeemBalance")}
                      checked={!!cart?.USE_BALANCE}
                      onClick={toggleUseBalance}
                    />
                  </div>

                  <div className="my-[16px] text-14 leading-22 flex justify-between">
                    <span>{t("totalNet")}</span>
                    <span className="text-20 font-semibold">
                      {formatNumber(getTotal(), lang, true)} €
                    </span>
                  </div>

                  <div
                    className={clsx(
                      "my-[16px] text-14 leading-22 flex justify-between"
                    )}
                  >
                    <span>
                      {t("paymentFee")} ({PaymentFee}%)
                    </span>
                    <span className="text-14 font-semibold">
                      {formatNumber(cart?.PAYMENT_FEE ?? 0, lang, true)} €
                    </span>
                  </div>

                  <div
                    className={clsx(
                      "my-[16px] mb-[24px] text-14 leading-22 flex justify-between",
                      {
                        hidden: getTotal(true) < 0.1,
                      }
                    )}
                  >
                    <span>{t("vat19")}</span>
                    <span className="text-14 font-semibold">
                      {formatNumber(getTotal(true), lang, true)} €
                    </span>
                  </div>

                  <Button
                    size="large"
                    $color="#369F17"
                    block
                    type="primary"
                    className="mt-[20px] font-semibold"
                    loading={checkoutLoading}
                    onClick={handleCheckoutClick}
                  >
                    {t("checkout")}
                  </Button>
                </>
              ) : (
                <div className="h-[100px] flex items-center justify-center">
                  <span className="text-14 text-content">
                    {t("noProducts")}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-[8px]">
            <div className="h-[64px] px-[24px] flex items-center justify-between">
              <div className="text-content text-16 font-semibold flex items-center gap-2">
                <InfoCircleIcon2 />
                {t("importantInfoTitle")}
              </div>
            </div>

            <div className="w-full border-t border-[#E9EBEF]"></div>

            <div className="text-content p-[24px]">
              <ul className="list-disc pl-[18px] text-14 leading-24">
                <li
                  className="mb-[18px]"
                  dangerouslySetInnerHTML={{
                    __html: t.raw("importantInfoLine1"),
                  }}
                />
                <li
                  className="mb-[18px]"
                  dangerouslySetInnerHTML={{
                    __html: t.raw("importantInfoLine2"),
                  }}
                />
                <li className="">{t("importantInfoSupport")}</li>
              </ul>
            </div>
          </div>

          <div className="bg-white rounded-[8px]">
            <div className="h-[64px] px-[24px] flex items-center justify-between">
              <div className="text-content text-16 font-semibold flex items-center gap-2">
                {t("questionsTitle")}
              </div>
            </div>

            <div className="w-full border-t border-[#E9EBEF]"></div>

            <div className="px-[24px] py-[24px] space-y-[22px]">
              <div className="text-content text-14 leading-22">
                {t("questionsBody")}
              </div>
              <div className="flex flex-col gap-[12px]">
                <a href="tel:+49022237960039" className="w-full">
                  <Button
                    $color="#F5F8FA"
                    size="large"
                    className="w-full font-semibold text-14 leading-18"
                  >
                    +49 (0) 222 3796 003 9
                  </Button>
                </a>
                <Button
                  id="launch-chat"
                  $color="#F5F8FA"
                  size="large"
                  className="w-full font-semibold text-14 leading-18"
                >
                  Online Chat
                </Button>
              </div>
              <div className="text-content text-14 leading-22">
                {t("areYouNew")}
              </div>
              <a
                href={
                  lang === "de"
                    ? "https://calendly.com/d/cpnv-wzq-ztc/personliches-beratungsgesprach"
                    : "https://calendly.com/d/cqkv-txq-9p9/personal-consultation"
                }
                target="_blank"
                className="w-full inline-block"
              >
                <Button
                  $color="#F5F8FA"
                  size="large"
                  className="w-full font-semibold text-14 leading-18"
                >
                  {t("bookAppointment")}
                </Button>
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

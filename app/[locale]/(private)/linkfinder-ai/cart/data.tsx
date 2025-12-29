"use client";
import Button from "@/components/Customized/Button";
import CheckButton from "@/components/Customized/CheckButton";
import { EmptyIllustration } from "@/components/Customized/Illustrations";
import { CopyIcon, ExportIcon2, TrashIcon } from "@/components/Icons";
import BasicMeta from "@/components/Others/BasicMeta";
import { useShared } from "@/context/SharedContext";
import { GetPaymentFee } from "@/data/fees";
import { ICartItem } from "@/types/cart";
import Axios from "@/utils/axios";
import { formatNumber } from "@/utils/functions";
import clsx from "clsx";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/routing";
import { useEffect, useState } from "react";
import { useTheme } from "@/components/theme-provider";

export default function Cart() {
  const [checkoutLoading, setcheckoutLoading] = useState(false);

  const router = useRouter();
  const t = useTranslations("LinkFinderAI");
  const lang = useLocale();
  const { customer } = useShared();
  const { themeKey } = useTheme();
  const darkMode = themeKey === "dark";
  const { cart, updateCart, updateUseBalance } = useShared();

  const toggleUseBalance = () => {
    updateUseBalance(!cart.USE_BALANCE);
  };

  const getTotal = (getTaxAmount = false) => {
    if (!cart.ITEMS?.length) return 0;

    const tax = customer?.TAXABLE ? 19 : 0;
    let productTotal = cart.TOTAL + cart.PAYMENT_FEE;

    const taxValue = +(productTotal * (tax / 100)).toFixed(2);

    if (!getTaxAmount) {
      return productTotal;
    } else {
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

  const hanldleTextApprovalClick = (item: ICartItem) => () => {
    updateCart("UPDATE", [{ ID: item.ID, TEXT_APPROVAL: !item.TEXT_APPROVAL }]);
  };

  const handleRemoveItem = (item: ICartItem) => () => {
    updateCart("REMOVE", [{ ID: item.ID }]);
  };

  const handleAddMoreItem = (item: ICartItem) => () => {
    updateCart("ADD", [
      {
        PRODUCT: item.PRODUCT,
        TEXT_APPROVAL: item.TEXT_APPROVAL,
        EXTENDED_CONTENT: item.EXTENDED_CONTENT,
      },
    ]);
  };

  const handleCheckoutClick = () => setcheckoutLoading(true);

  const handleCheckout = async () => {
    if (cart.TOTAL > 0) {
      try {
        const res = await Axios.post("/api/v2/cart/checkout", {
          customer_id: customer.ID,
          cancelPath: "/linkfinder-ai/cart",
        });

        if (res.data?.sessionUrl) {
          let { sessionId, event, sessionUrl } = res.data;
          // @ts-ignore
          gtag("event", "begin_checkout", event);

          if (!sessionUrl) {
            console.error(
              "Checkout URL not provided by API. Please ensure backend returns session.url"
            );
            setcheckoutLoading(false);
            return;
          }

          const checkoutUrl = sessionUrl;

          // Redirect to Stripe Checkout using the session URL
          window.location.href = checkoutUrl;
        }
      } catch (error) {
        console.error("Checkout error:", error);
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
      <BasicMeta title="Linkfinder" />
      <div
        style={
          darkMode
            ? {
                backgroundImage:
                  "radial-gradient(50% 50% at 50% 50%, rgba(21, 110, 246, 0.18) 0%, rgba(12, 17, 29, 0.1) 100%)",
                backgroundPosition: "center top",
                backgroundSize: "100% calc(100vh - 100px)",
                backgroundRepeat: "no-repeat",
              }
            : {}
        }
        className="dark:mt-[32px] grid grid-cols-12 gap-[36px] min-h-screen"
      >
        <div className="col-span-8 flex flex-col gap-[40px]">
          {cart.ITEMS?.length ? (
            [...cart?.ITEMS]
              // @ts-ignore
              .sort((a, b) => new Date(b.CREATED_AT) - new Date(a.CREATED_AT))
              .map((item, index) => (
                <div
                  key={item.ID}
                  className="bg-white dark:bg-[#0A0D1473] border border-[#E5E7EB] dark:border-[#1F242F] rounded-[8px]"
                >
                  <div className="h-[65px] px-[24px] flex items-center justify-between">
                    <div className="flex items-center gap-[18px]">
                      <Link
                        href={`/backlinks/${encodeURIComponent(
                          item.PRODUCT
                        )}?backUrl=/cart`}
                      >
                        <Button
                          icon={
                            <ExportIcon2 className="h-[20px] w-[20px] dark:stroke-content" />
                          }
                          className="h-[40px] w-[40px] min-w-[40px] dark:border-0"
                        />
                      </Link>
                      <div className="text-content text-16 font-semibold">
                        <span>{index + 1}.</span>
                        <Link
                          href={`/backlinks/${encodeURIComponent(
                            item.PRODUCT
                          )}?backUrl=/cart`}
                        >
                          <span className="ml-3 text-primary dark:text-content">
                            {item.PRODUCT}
                          </span>
                        </Link>
                      </div>
                    </div>

                    <div className="flex gap-[10px]">
                      <Button
                        icon={
                          <CopyIcon className="h-[22px] w-[22px] text-content dark:stroke-content" />
                        }
                        onClick={handleAddMoreItem(item)}
                        className="h-[40px] w-[40px] min-w-[40px] dark:border-0"
                      />
                      <Button
                        icon={
                          <TrashIcon className="h-[20px] w-[20px] stroke-[#B54708] dark:stroke-content" />
                        }
                        onClick={handleRemoveItem(item)}
                        className="h-[40px] w-[40px] min-w-[40px] dark:border-0"
                      />
                    </div>
                  </div>

                  <div className="w-full border-t border-[#E9EBEF] dark:border-[#1F242F]"></div>

                  <div className="p-[26px]">
                    <span className="text-content text-14 font-semibold">
                      {t("Configuration of the text")}
                    </span>

                    <div className="mt-[26px] grid gap-[24px]">
                      <CheckButton
                        checked={item.EXTENDED_CONTENT}
                        label={t("Extended text (1400 words)")}
                        onClick={hanldleExtendContentClick(item)}
                        extra={
                          <span className="text-14 text-content font-semibold">
                            + 50€
                          </span>
                        }
                      />

                      <CheckButton
                        checked={item.TEXT_APPROVAL}
                        label={t("Receive content for revision")}
                        onClick={hanldleTextApprovalClick(item)}
                        extra={
                          <span className="text-14 text-content font-semibold">
                            + 50€
                          </span>
                        }
                      />
                    </div>
                  </div>
                </div>
              ))
          ) : (
            <div className="bg-white dark:bg-[#0A0D1473] border border-[#E5E7EB] dark:border-[#1F242F] rounded-[8px] min-h-[550px] flex items-center justify-center flex-col">
              <EmptyIllustration className="w-[160px]" />
              <div className="text-20 leading-[58px] text-primary font-semibold">
                {t("Your shopping cart is empty")}
              </div>
              <div className="text-14 text-content leading-24 max-w-[390px] text-center">
                {t(
                  "Add products by clicking on the shopping cart icon in our product catalog"
                )}
              </div>
              <div className="mt-[35px] w-full flex justify-center gap-[18px] px-[100px]">
                <Link href="/dashboard" className="flex-1">
                  <Button
                    $color="#F0F4F8"
                    $darkMode={darkMode}
                    className="h-[40px] text-[#151E34] text-14 w-full flex-1 border-0 font-semibold"
                  >
                    {t("Go to Dashboard")}
                  </Button>
                </Link>
                <Link href="/contentlinks" className="flex-1">
                  <Button
                    type="primary"
                    $color={darkMode ? "#E1FF00" : "#3e4fea"}
                    $darkMode={darkMode}
                    className="h-[40px] text-14 text-white! dark:text-[#151E34] w-full flex-1 font-semibold"
                  >
                    {t("Go to Backlinks")}
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
        <div className="col-span-4 flex flex-col gap-[32px]">
          <div className="bg-white dark:bg-[#0A0D1473] border border-[#E5E7EB] dark:border-[#1F242F] rounded-[8px]">
            <div className="h-[65px] px-[24px] flex items-center justify-between">
              <div className="text-content text-16 font-semibold">
                {t("Summary")}
              </div>
            </div>

            <div className="w-full border-t border-[#E9EBEF] dark:border-[#1F242F]"></div>

            <div className="p-[24px]">
              {cart?.ITEMS?.length ? (
                <>
                  <div className="grid gap-[14px]">
                    {cart.ITEMS.sort(
                      // @ts-ignore
                      (a, b) => new Date(b.CREATED_AT) - new Date(a.CREATED_AT)
                    ).map((item) => (
                      <>
                        <div
                          key={item.ID}
                          className="text-dark1 dark:text-content"
                        >
                          <div
                            className={clsx(
                              "text-14 leading-22 flex justify-between",
                              {
                                "pb-[10px]":
                                  item.DISCOUNT_VALUE < 1 &&
                                  item.EXTRAS_PRICE === 0,
                              }
                            )}
                          >
                            <span>{item.PRODUCT}</span>
                            <span className="font-semibold">
                              {formatNumber(item.PRICE, lang, true)} €
                            </span>
                          </div>
                          <div
                            className={clsx(
                              "mb-[8px] text-12 leading-18 flex justify-between",
                              {
                                hidden: item.DISCOUNT_VALUE < 1,
                              }
                            )}
                          >
                            <span>{t("Base Price")}</span>
                            <span className="line-through">
                              {formatNumber(item.ORIGINAL_PRICE, lang, true)} €
                            </span>
                          </div>

                          <div
                            className={clsx(
                              "mb-[4px] text-12 leading-18 flex justify-between",
                              {
                                hidden: !item.EXTENDED_CONTENT,
                              }
                            )}
                          >
                            <span>{t("Text - 1400 words")}</span>
                            <span>50,00 €</span>
                          </div>
                          <div
                            className={clsx(
                              "mb-[4px] text-12 leading-18 flex justify-between",
                              {
                                hidden: !item.TEXT_APPROVAL,
                              }
                            )}
                          >
                            <span>{t("Additional text approvement")}</span>
                            <span>50,00 €</span>
                          </div>
                        </div>
                        <div className="w-full border-t border-[#E9EBEF] dark:border-[#1F242F]"></div>
                      </>
                    ))}
                  </div>

                  {/* <div className="mt-[10px] w-full border-t border-[#E9EBEF] dark:border-[#1F242F]"></div> */}

                  <div
                    className={clsx("mt-[10px]", {
                      hidden: customer.BALANCE === 0,
                    })}
                  >
                    <CheckButton
                      size="small"
                      label={t("Redeem Balance")}
                      checked={cart.USE_BALANCE}
                      onClick={toggleUseBalance}
                    />
                  </div>

                  <div className="dark:text-content my-[16px] text-14 leading-22 flex justify-between">
                    <span>{t("Total (net):")}</span>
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
                      {t("Payment Fee")} ({GetPaymentFee(cart?.PAYMENT_FEE)}%)
                    </span>
                    <span className="text-14 font-semibold">
                      {formatNumber(cart?.PAYMENT_FEE, lang, true)} €
                    </span>
                  </div>

                  <div
                    className={clsx(
                      "my-[16px] mb-[24px] text-14 leading-22 flex justify-between",
                      {
                        hidden: getTotal(true) < 1,
                      }
                    )}
                  >
                    <span>{t("19% VAT")}</span>
                    <span className="text-14 font-semibold">
                      {formatNumber(getTotal(true), lang, true)} €
                    </span>
                  </div>

                  <Button
                    size="large"
                    $color={darkMode ? "#E1FF00" : "#3e4fea"}
                    $darkMode={darkMode}
                    block
                    type="primary"
                    className="mt-[20px] font-semibold text-white dark:text-[#151E34] "
                    loading={checkoutLoading}
                    onClick={handleCheckoutClick}
                  >
                    {t("Checkout")}
                  </Button>
                </>
              ) : (
                <div className="h-[100px] flex items-center justify-center">
                  <span className="text-14 text-content">
                    {t("No products in your cart")}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-[#0A0D1473] border border-[#E5E7EB] dark:border-[#1F242F] rounded-[8px]">
            <div className="h-[65px] px-[24px] flex items-center justify-between">
              <div className="text-content text-16 font-semibold">
                {t("Information")}
              </div>
            </div>

            <div className="w-full border-t border-[#E9EBEF] dark:border-[#1F242F]"></div>

            <div className="text-content p-[24px]">
              <ul className="list-disc pl-[18px] text-14 leading-24">
                <li className="mb-[18px] font-semibold">
                  {t(
                    "Link targets and anchor texts are only personalised after payment"
                  )}
                </li>
                <li className="mb-[18px]">
                  {t("Your backlink will usually be delivered within 6 days")}
                </li>
                <li className="">
                  {t(
                    "If you have any questions, just write to us in the live chat - we will be happy to help you choose the right links or help you with technical problems"
                  )}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

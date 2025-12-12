"use client";
import { useShared } from "@/context/SharedContext";
import { useTheme } from "@/components/theme-provider";
import Axios from "@/utils/axios";
import { formatNumber } from "@/utils/functions";
import clsx from "clsx";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/routing";
import { useEffect, useState } from "react";

export default function StickyCartOverview() {
  const t = useTranslations("global");
  const lang = useLocale();
  const { cart } = useShared();
  const { customer } = useShared();
  const { darkMode } = useTheme();
  const router = useRouter();

  const [checkoutLoading, setcheckoutLoading] = useState(false);

  const handleCheckoutClick = () => setcheckoutLoading(true);

  const handleCheckout = async () => {
    if (cart.TOTAL > 0) {
      const res = await Axios.post("/api/v2/cart/checkout");
      if (res.data?.sessionUrl) {
        let { sessionId, event, sessionUrl } = res.data;
        // @ts-ignore
        gtag("event", "begin_checkout", event);

        if (!sessionUrl) {
          console.error(
            "Checkout URL not provided by API. Please ensure backend returns session.url"
          );
          return;
        }

        const checkoutUrl = sessionUrl;

        // Redirect to Stripe Checkout using the session URL
        window.location.href = checkoutUrl;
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

  if (!cart?.ITEMS?.length) {
    return <></>;
  }

  return (
    <div
      style={{
        background: "#FFFFFF0D",
        backdropFilter: "blur(15px)",
      }}
      className="fade-in border-t border-[#FFFFFF1A] h-[87px] w-full absolute bottom-0 left-0 right-0 flex justify-center px-[40px]"
    >
      <div className="flex items-center justify-between gap-[46px] h-full max-w-[1380px] w-full">
        <div className="flex-1 flex justify-center items-end flex-col">
          <div className="dark:text-[#DCDBDB] text-[28px] font-semibold leading-[37px]">
            {lang === "de"
              ? `${formatNumber(cart.TOTAL, lang)} €`
              : `€ ${formatNumber(cart.TOTAL, lang)}`}
          </div>
          <div className="dark:text-[#DCDBDB] text-14 leading-24">
            {t("Subtotal (net)")}
          </div>
        </div>

        <Link href="/cart">
          <button
            style={{
              transition: "width 0.5s ease-in forwards",
              boxShadow: darkMode
                ? "0px 0px 10px 1px #E1FF00B2"
                : "0px 0px 10px 1px #3E4FEAB2",
            }}
            className={clsx(
              "!h-[56px] !w-[187px] rounded-[10px] !text-white dark:!text-[#0C111D] text-14 leading-[24px] !font-bold !bg-[#3e4fea] dark:!bg-[#E1FF00] hover:!scale-[1.05]"
            )}
          >
            {t("Checkout")}
          </button>
        </Link>
      </div>
    </div>
  );
}

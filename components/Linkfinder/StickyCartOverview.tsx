import { useShared } from "@/context/SharedContext";
import Axios from "@/utils/axios";
import { formatNumber } from "@/utils/functions";
import { loadStripe } from "@stripe/stripe-js";
import clsx from "clsx";
import  { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

export default function StickyCartOverview() {
  const { t, lang } = useTranslation("global");
  const { cart } = useShared();
  const { customer, darkMode } = useShared();
  const router = useRouter();

  const [checkoutLoading, setcheckoutLoading] = useState(false);

  const handleCheckoutClick = () => setcheckoutLoading(true);

  const handleCheckout = () => {
    if (cart.TOTAL > 0) {
      Axios.post("/api/v2/cart/checkout").then((res) => {
        if (!!res.data?.sessionId) {
          let { sessionId, publicKey, event } = res.data;

          // @ts-ignore
          gtag("event", "begin_checkout", event);

          // Load the Stripe library and create a Stripe instance
          loadStripe(publicKey).then((stripe) => {
            // Redirect the user to the Stripe checkout page with the session ID
            stripe?.redirectToCheckout({ sessionId });
          });
        }
      });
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
              "h-[56px] w-[187px] rounded-[10px] text-white dark:text-[#0C111D] text-14 leading-[24px] font-bold bg-[#3e4fea] dark:bg-[#E1FF00] hover:scale-[1.05]"
            )}
          >
            {t("Checkout")}
          </button>
        </Link>
      </div>
    </div>
  );
}

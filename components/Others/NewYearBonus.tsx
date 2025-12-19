import { useShared } from "@/context/SharedContext";
import Axios from "@/utils/axios";
import { formatNumber } from "@/utils/functions";
import { loadStripe } from "@stripe/stripe-js";
import { useLocale, useTranslations } from "next-intl";
import React from "react";
import styled from "styled-components";
import Button from "../Customized/Button";
import { CartIcon } from "../Icons";

const StyledButton = styled(Button)`
  .ant-btn-icon {
    margin-left: 0 !important;
  }
  .ant-btn-loading-icon {
    color: white;
  }
`;

const NewYearBonus = () => {
  const t = useTranslations("Dashboard");
  const lang = useLocale();
  const { customer } = useShared();

  const [loadingPackage, setLoadingPackage] = React.useState<string | null>(
    null
  );

  const bonuses = [
    {
      amount: formatNumber(2500, lang, false, true, true) + " " + t("Top-Up"),
      progress: "5%",
      bonus: "+ 300 € Bonus",
      key: "2500_300",
      price: 2500,
    },
    {
      amount: formatNumber(5000, lang, false, true, true) + " " + t("Top-Up"),
      progress: "10%",
      bonus: "+ 800 € Bonus",
      key: "5000_800",
      price: 5000,
    },
    {
      amount: formatNumber(10000, lang, false, true, true) + " " + t("Top-Up"),
      progress: "20%",
      bonus: "+ 2.000 € Bonus",
      key: "10000_2000",
      price: 10000,
    },
    {
      amount: formatNumber(15000, lang, false, true, true) + " " + t("Top-Up"),
      progress: "30%",
      bonus: "+ 3.500 € Bonus",
      key: "15000_3500",
      price: 15000,
    },
    {
      amount: formatNumber(30000, lang, false, true, true) + " " + t("Top-Up"),
      progress: "60%",
      bonus: "+ 7.500 € Bonus",
      key: "30000_7500",
      price: 30000,
    },
    {
      amount: formatNumber(50000, lang, false, true, true) + " " + t("Top-Up"),
      progress: "100%",
      bonus: "+ 15.000 € Bonus",
      key: "50000_15000",
      price: 50000,
    },
  ];

  const handleCheckout = async (packageKey: string) => {
    setLoadingPackage(packageKey);
    try {
      // Get the current page URL and remove any query parameters
      let prefixUrl = window.location.href.split("?")[0];

      // Convert the product price to a number
      //   let price = 100;

      let customerId = customer?.ID;

      const package_price = bonuses.find((b) => b.key === packageKey)?.price;

      // Construct an object with data to be sent to the server
      let data = {
        package_key: packageKey,
        // amount: price, // Calculate the total amount including tax and convert to cents
        currency: "eur",
        successUrl: `${prefixUrl}?payment=success&customer_id=${customerId}&newyear_bonus=${packageKey}&session_id={CHECKOUT_SESSION_ID}`, // URL to redirect to on successful payment
        cancelUrl: `${prefixUrl}?payment=cancel&customer_id=${customerId}`, // URL to redirect to on cancelled payment
      };

      // Send a POST request to the server to create a payment intent, extract the session ID and public key from the response
      let { sessionId, publicKey, sessionUrl } = (
        await Axios.post("/api/v2/others/create-bonus-intent", data)
      ).data;

      // fire event
      let pkgEventName = `NEWYEAR_BONUS_${packageKey}`;

      // @ts-ignore
      gtag("event", "begin_checkout", {
        value: package_price,
        currency: "EUR",
        items: [
          {
            item_id: pkgEventName,
            item_name: pkgEventName,
            currency: "EUR",
            price: package_price,
            quantity: 1,
          },
        ],
      });

      // Load the Stripe library and create a Stripe instance
      // const stripe = await loadStripe(publicKey);

      // Redirect the user to the Stripe checkout page with the session ID
      // await stripe?.redirectToCheckout({ sessionId });
      window.location.href = sessionUrl ?? "/";
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingPackage(null);
    }
  };

  return (
    <div className="col-span-12 bg-white rounded-[8px] relative p-8">
      {/* Bonus Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {bonuses.map((bonus, index) => (
          <div
            key={index}
            className="bg-[#F5F8FA] p-4 rounded-xl justify-between flex items-center gap-4"
          >
            <div className="flex-1">
              <div className="text-[14px] leading-[18px] flex justify-between">
                <p className="text-[#475467]">{bonus.amount}</p>
                <p className="text-[#369F17] font-[800]">{bonus.bonus}</p>
              </div>
              <div className="h-[7px] bg-[#369F1726] rounded-full mt-2">
                <div
                  className="h-[7px] bg-[#369F17] rounded-full"
                  style={{ width: bonus.progress }}
                ></div>
              </div>
            </div>
            <div>
              <StyledButton
                onClick={() => handleCheckout(bonus.key)}
                loading={loadingPackage === bonus.key}
                disabled={loadingPackage !== null}
                $color="#1A73E8"
                className="h-[38px] min-w-[38px] flex !border-none !shadow-none"
                icon={
                  <CartIcon className="h-[16px] min-w-[16px] w-[16px] stroke-white" />
                }
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NewYearBonus;

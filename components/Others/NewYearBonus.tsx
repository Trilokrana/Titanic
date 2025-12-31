"use client";

import { useShared } from "@/context/SharedContext";
import Axios from "@/utils/axios";
import { formatNumber } from "@/utils/functions";
import { useLocale, useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import styled from "styled-components";
import Button from "../Customized/Button";
import { CartIcon } from "../Icons";
import moment from "moment-timezone";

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

  const [hideBonus, setHideBonus] = useState(false);
  const [loadingPackage, setLoadingPackage] = useState<string | null>(null);

  useEffect(() => {
    const checkBerlinTime = () => {
      const berlinNow = moment().tz("Europe/Berlin");

      const cutoff = moment
        .tz("Europe/Berlin")
        .year(berlinNow.year())
        .month(11)
        .date(31)
        .endOf("day");

      if (berlinNow.isAfter(cutoff)) {
        setHideBonus(true);
      }
    };

    checkBerlinTime();
    const interval = setInterval(checkBerlinTime, 10_000);

    return () => clearInterval(interval);
  }, []);

  if (hideBonus) return <></>;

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
      let prefixUrl = window.location.href.split("?")[0];
      let customerId = customer?.ID;
      const package_price = bonuses.find((b) => b.key === packageKey)?.price;

      let data = {
        package_key: packageKey,
        currency: "eur",
        successUrl: `${prefixUrl}?payment=success&customer_id=${customerId}&newyear_bonus=${packageKey}&session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${prefixUrl}?payment=cancel&customer_id=${customerId}`,
      };

      let { sessionUrl } = (
        await Axios.post("/api/v2/others/create-bonus-intent", data)
      ).data;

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

      window.location.href = sessionUrl ?? "/";
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingPackage(null);
    }
  };

  return (
    <div className="col-span-12">
      <div className="col-span-12 bg-white rounded-[8px] relative p-8">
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
                  />
                </div>
              </div>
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
          ))}
        </div>
      </div>
    </div>
  );
};

export default NewYearBonus;

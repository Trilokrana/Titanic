"use client";
import Button from "@/components/Customized/Button";
import { ShopifyWordPressIcons } from "@/components/Customized/Illustrations";
import Modal from "@/components/Customized/Modal";
import {
  CmsUploadPrice,
  InfographicCreationPrice,
  // OG_CmsUploadPrice,
  // OG_InfographicCreationPrice,
  PremiumContentPlans,
} from "@/data/premium-content";
import Axios from "@/utils/axios";

import { Checkbox, Divider, ModalProps } from "antd";
import { useMessage } from "@/hooks/useMessage";
import { cn } from "@/utils/cn";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

interface PremiumContentModalProps extends ModalProps {
  selectedPlan: null | string;
}

export default function PremiumContentModal({
  selectedPlan,
  ...props
}: PremiumContentModalProps) {
  const t = useTranslations("premium_content");
  const message = useMessage();
  const [cmsUpload, setCmsUpload] = useState(false);
  const [infographicCreation, setInfographicCreation] = useState(false);
  const [stripeLoading, setStripeLoading] = useState(false);

  const getPlanPrice = () => {
    return (
      PremiumContentPlans.plans.find((p) => p.title === selectedPlan)?.price ??
      0
    );
  };

  const getPlanTextsCount = () => {
    return (
      PremiumContentPlans.plans.find((p) => p.title === selectedPlan)
        ?.textsPerMonth ?? 0
    );
  };

  const getCmsUploadPrice = (price?: number) => {
    return (
      // @ts-ignore
      PremiumContentPlans.plans.find((p) => p.title === selectedPlan)
        ?.textsPerMonth * (price ?? CmsUploadPrice ?? 0)
    );
  };

  const getInfographicCreationPrice = (price?: number) => {
    return (
      // @ts-ignore
      PremiumContentPlans.plans.find((p) => p.title === selectedPlan)
        ?.textsPerMonth * (price ?? InfographicCreationPrice ?? 0)
    );
  };

  const getTotal = () => {
    return (
      +(
        PremiumContentPlans.plans.find((p) => p.title === selectedPlan)
          ?.price ?? 0
      ) +
      (cmsUpload ? getCmsUploadPrice() : 0) +
      (infographicCreation ? getInfographicCreationPrice() : 0)
    );
  };

  // Temporary function
  // const getTotalOg = () => {
  //   return (
  //     +(
  //       PremiumContentPlans.plans.find((p) => p.title === selectedPlan)
  //         ?.price ?? 0
  //     ) +
  //     (cmsUpload ? getCmsUploadPrice(OG_CmsUploadPrice) : 0) +
  //     (infographicCreation
  //       ? getInfographicCreationPrice(OG_InfographicCreationPrice)
  //       : 0)
  //   );
  // };

  const handleStripeCheckout = async () => {
    Axios.post("/api/v2/premium-content/checkout", {
      selectedPlan,
      cancelPath: "/premium-content",
      cmsUpload,
      infographicCreation,
    })
      .then((res) => {
        if (!!res.data?.sessionUrl) {
          let { sessionId, event, sessionUrl } = res.data;

          // @ts-ignore
          gtag("event", "begin_checkout", event);

          if (!sessionUrl) {
            console.error(
              "Checkout URL not provided by API. Please ensure backend returns session.url"
            );
            message.error("Unable to initialize checkout. Please try again.");
            setStripeLoading(false);
            return;
          }

          const checkoutUrl = sessionUrl;

          // Redirect to Stripe Checkout using the session URL
          window.location.href = checkoutUrl;
        }
      })
      .catch((err) => {
        console.log(err);
        message.error("Something went wrong!");
        setStripeLoading(false);
      });
  };

  useEffect(() => {
    if (stripeLoading) {
      handleStripeCheckout();
    }
  }, [stripeLoading]);

  return (
    <Modal
      {...props}
      footer={false}
      closeIcon={
        <svg
          width={24}
          height={24}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M18 6L6 18M6 6L18 18"
            stroke="#98A2B3"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      }
    >
      <div className="!text-[#475467]">
        <div className="!text-18 leading-[28px] !font-semibold">
          {t("Customisation")}
        </div>
        <div className="!text-14 mt-[4px] leading-[20px] !font-normal !text-[#718096]">
          {t("Customise your text package to suit your needs:")}
        </div>
      </div>

      <div
        className={cn(
          "relative mt-[20px] cursor-pointer rounded-[12px] !border !border-[#E4E7EC] p-[16px] pr-[46px] transition-[border] select-none",
          {
            "!border-2 !border-[#1A73E8]": cmsUpload,
          }
        )}
        onClick={() => setCmsUpload(!cmsUpload)}
      >
        <div className="text-14 leading-20">
          <span className="!font-semibold">
            {t("incl")} {t("Text Integration")}
          </span>{" "}
          <span className="">
            {t("only")} {/* <span className="line-through">39€</span> */}
            39€ {t("per Text")} (+{getCmsUploadPrice()}€{t("mo")})
          </span>
        </div>

        <div className="mt-[10px] text-[13px] font-light text-[#718096]">
          {t("cms_upload_desc")} <br />
          <br />
          <span className="italic">
            <span className="font-bold">{t("Note:")}</span>{" "}
            {t("Available only for WordPress, Shopify, and Webflow!")}
          </span>
        </div>

        <div className="absolute right-[16px] bottom-[16px]">
          <ShopifyWordPressIcons />
        </div>

        <Checkbox
          checked={cmsUpload}
          className="absolute top-[16px] right-[16px]"
        />
      </div>

      {/* Remporarily disabled inforgraphic add-on */}
      {/* <div
        className={cn(
          "relative mt-[20px] p-[16px] pr-[46px] border border-[#E4E7EC] transition-[border]  rounded-[12px] cursor-pointer select-none",
          {
            "!border-2 !border-[#1A73E8]": infographicCreation,
          }
        )}
        onClick={() => setInfographicCreation(!infographicCreation)}
      >
        <div className="text-14 leading-20">
          <span className="font-semibold">
            {t("incl")} {t("Infographic Creation")}
          </span>{" "}
          <span className="">
            {t("only")} {/* <span className="line-through">59€</span> */}
      {/* 59€ {t("per Text")} (+{getInfographicCreationPrice()}€{t("mo")})
          </span>
        </div>

        <div className="mt-[10px] text-[13px] text-[#718096] font-light">
          {t(
            "Google loves unique images and infographics! Use our infographic service for just €59 per text and infographic. Additionally, infographics significantly increase the likelihood of generating free backlinks from other websites."
          )}
        </div>

        <Checkbox
          checked={infographicCreation}
          className="absolute top-[16px] right-[16px]"
        />
      </div> */}

      <div className="mt-[32px] grid gap-[8px]">
        <div className="flex items-center justify-between">
          <div className="!text-14 leading-20">
            <span className="!font-semibold">{t("Premium Content")}</span> (
            {getPlanTextsCount() + " "}
            {t("Texts per Month")})
          </div>

          <div className="flex items-center gap-[4px]">
            <div>{+getPlanPrice()} €</div>
            {/* <div className="line-through">{getPlanPrice()}€</div> */}
          </div>
        </div>

        {cmsUpload && (
          <div className="flex items-center justify-between">
            <div className="text-14 leading-20">+ {t("Text Integration")}</div>

            <div className="flex items-center gap-[4px]">
              <div>{+getCmsUploadPrice()} €</div>
              {/* <div className="line-through">
                {getCmsUploadPrice(OG_CmsUploadPrice)}€
              </div> */}
            </div>
          </div>
        )}

        {infographicCreation && (
          <div className="flex items-center justify-between">
            <div className="text-14 leading-20">
              + {t("Infographic Creation")}
            </div>

            <div className="flex items-center gap-[4px]">
              <div>{+getInfographicCreationPrice()} €</div>
              {/* <div className="line-through">
                {getInfographicCreationPrice(OG_InfographicCreationPrice)}€
              </div> */}
            </div>
          </div>
        )}

        <hr className="my-[12px] border-[#E4E7EC]" />

        <div className="flex items-start justify-between">
          <div className="!text-14 leading-20 !font-semibold">
            {t("Total (net)")}
          </div>

          <div className="flex flex-col items-end gap-[4px]">
            <div>
              {getTotal()} €{t("mo")}
            </div>
            {/* <div className="line-through">
              {getTotalOg()}€{t("mo")}
            </div> */}
          </div>
        </div>
      </div>

      <div className="mt-[24px] flex items-center gap-[12px]">
        <Button
          $color="#F5F8FA"
          type="primary"
          className="!text-14 !h-[48px] flex-1 !rounded-[8px] !font-semibold !text-[#475467] !shadow-none"
          disabled={stripeLoading}
          onClick={() => {
            // @ts-ignore
            props?.onCancel();
          }}
        >
          {t("Cancel")}
        </Button>
        <Button
          $color="#1A73E8"
          type="primary"
          className="!text-14 !h-[48px] flex-1 !rounded-[8px] !font-semibold !shadow-none"
          loading={stripeLoading}
          onClick={() => setStripeLoading(true)}
        >
          {t("Checkout")}
        </Button>
      </div>
    </Modal>
  );
}

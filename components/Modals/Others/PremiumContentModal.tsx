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
import { loadStripe } from "@stripe/stripe-js";
import { Checkbox, Divider, message, ModalProps } from "antd";
import clsx from "clsx";
import useTranslation from "next-translate/useTranslation";
import { useEffect, useState } from "react";

interface PremiumContentModalProps extends ModalProps {
  selectedPlan: null | string;
}

export default function PremiumContentModal({
  selectedPlan,
  ...props
}: PremiumContentModalProps) {
  const { t } = useTranslation("global");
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
      <div className="text-[#475467]">
        <div className="text-18 leading-[28px] font-semibold">
          {t("Customisation")}
        </div>
        <div className="mt-[4px] text-14 text-[#718096] leading-[20px] font-normal">
          {t("Customise your text package to suit your needs:")}
        </div>
      </div>

      <div
        className={clsx(
          "relative mt-[20px] p-[16px] pr-[46px] border border-[#E4E7EC] transition-[border]  rounded-[12px] cursor-pointer select-none",
          {
            "!border-2 !border-[#1A73E8]": cmsUpload,
          }
        )}
        onClick={() => setCmsUpload(!cmsUpload)}
      >
        <div className="text-14 leading-20">
          <span className="font-semibold">
            {t("incl.")} {t("Text Integration")}
          </span>{" "}
          <span className="">
            {t("only")} {/* <span className="line-through">39€</span> */}
            39€ {t("per Text")} (+{getCmsUploadPrice()}€{t("/mo.")})
          </span>
        </div>

        <div className="mt-[10px] text-[13px] text-[#718096] font-light">
          {t(
            "You can sit back and relax - we'll write your texts and upload them directly to your CMS. Additionally, all newly created pages will be optimised for search engines."
          )}{" "}
          <br />
          <br />
          <span className="italic">
            <span className="font-bold">{t("Note:")}</span>{" "}
            {t("Available only for WordPress, Shopify, and Webflow!")}
          </span>
        </div>

        <div className="absolute bottom-[16px] right-[16px]">
          <ShopifyWordPressIcons />
        </div>

        <Checkbox
          checked={cmsUpload}
          className="absolute top-[16px] right-[16px]"
        />
      </div>

      {/* Remporarily disabled inforgraphic add-on */}
      {/* <div
        className={clsx(
          "relative mt-[20px] p-[16px] pr-[46px] border border-[#E4E7EC] transition-[border]  rounded-[12px] cursor-pointer select-none",
          {
            "!border-2 !border-[#1A73E8]": infographicCreation,
          }
        )}
        onClick={() => setInfographicCreation(!infographicCreation)}
      >
        <div className="text-14 leading-20">
          <span className="font-semibold">
            {t("incl.")} {t("Infographic Creation")}
          </span>{" "}
          <span className="">
            {t("only")} {/* <span className="line-through">59€</span> */}
      {/* 59€ {t("per Text")} (+{getInfographicCreationPrice()}€{t("/mo.")})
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

      <div className="grid gap-[8px] mt-[32px]">
        <div className="flex items-center justify-between">
          <div className="text-14 leading-20">
            <span className="font-semibold">Premium Content</span> (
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
          <div className="text-14 font-semibold leading-20">
            {t("Total (net)")}
          </div>

          <div className="flex flex-col items-end gap-[4px]">
            <div>
              {getTotal()} €{t("/mo.")}
            </div>
            {/* <div className="line-through">
              {getTotalOg()}€{t("/mo.")}
            </div> */}
          </div>
        </div>
      </div>

      <div className="mt-[24px] flex items-center gap-[12px]">
        <Button
          $color="#F5F8FA"
          type="primary"
          className="flex-1 h-[48px] !text-[#475467] rounded-[4px] text-14 font-semibold !shadow-none"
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
          className="flex-1 h-[48px] rounded-[4px] text-14 font-semibold !shadow-none"
          loading={stripeLoading}
          onClick={() => setStripeLoading(true)}
        >
          {t("Checkout")}
        </Button>
      </div>
    </Modal>
  );
}

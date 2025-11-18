import stripe from "@/utils/stripe";
import config from "@/utils/config";
import Stripe from "stripe";

export const Tax = 19;

export const PaymentFee = 1.9;

export const ApplyPaymentFee = (amount: number) =>
  +(+amount * (1 + PaymentFee / 100)).toFixed(2);

export const GetPaymentFee = (amount: number) =>
  +(+amount * (PaymentFee / 100)).toFixed(2);

export const AddPaymentFeeStripeItem = (
  stripeLineItems: Stripe.Checkout.SessionCreateParams.LineItem[],
  feeAmount: number,
  lang: string
) => {
  return [
    ...stripeLineItems,
    {
      price_data: {
        currency: "eur",
        product_data: {
          name:
            lang == "de"
              ? `Transaktionsgebühr (${PaymentFee}%)`
              : `Payment Fee (${PaymentFee}%)`,
        },
        unit_amount: Math.round(feeAmount * 100),
      },
      quantity: 1,
      tax_rates: [config.taxRate],
    },
  ] as Stripe.Checkout.SessionCreateParams.LineItem[];
};

export const ApplyPaymentFeeStripeItem = (
  stripeLineItems: Stripe.Checkout.SessionCreateParams.LineItem[],
  lang: string,
  recurring = false
) => {
  let itemsTotal = stripeLineItems.reduce((b, a) => {
    let _total = (a.price_data?.unit_amount ?? 0) * (a.quantity ?? 1);
    return b + _total;
  }, 0);

  return [
    ...stripeLineItems,
    {
      price_data: {
        currency: "eur",
        product_data: {
          name:
            lang == "de"
              ? `Transaktionsgebühr (${PaymentFee}%)`
              : `Payment Fee (${PaymentFee}%)`,
        },
        unit_amount: Math.round(itemsTotal * (PaymentFee / 100)),
        ...(recurring ? { recurring: { interval: "month" } } : {}),
      },
      quantity: 1,
      tax_rates: [config.taxRate],
    },
  ] as Stripe.Checkout.SessionCreateParams.LineItem[];
};

export const AsyncApplyPaymentFeeStripeItem = async (
  stripeLineItems: Stripe.Checkout.SessionCreateParams.LineItem[],
  lang: string
) => {
  let itemsTotal = 0;

  for (let i = 0; i < stripeLineItems.length; i++) {
    const { price } = stripeLineItems[i];
    if (!!price) {
      let priceResp = await stripe.prices.retrieve(price);
      if (!!priceResp.unit_amount) {
        itemsTotal += priceResp.unit_amount;
      }
    }
  }

  if (itemsTotal == 0) return stripeLineItems;

  return [
    ...stripeLineItems,
    {
      price_data: {
        currency: "eur",
        product_data: {
          name:
            lang == "de"
              ? `Transaktionsgebühr (${PaymentFee}%)`
              : `Payment Fee (${PaymentFee}%)`,
        },
        unit_amount: Math.round(itemsTotal * (PaymentFee / 100)),
      },
      quantity: 1,
      tax_rates: [config.taxRate],
    },
  ] as Stripe.Checkout.SessionCreateParams.LineItem[];
};

import { ICountry } from "@/data/countries";
import { ICartItem } from "@/types/cart";
import { ORDER_EXTRAS_TITLES } from "@/utils/constants";
import { getCartProductName } from "@/utils/functions";
import stripe from "@/utils/stripe";
import supabaseAdmin from "@/utils/supabase-admin";
import config from "@/utils/config";
import Stripe from "stripe";

// Function to create invoice data
export function createInvoiceData(
  countryData: ICountry | null,
  customerData: { customerShowName: string; VAT_ID: string; BILLING_ID?: any }
) {
  const footerText =
    countryData?.country_name === "Germany"
      ? "none"
      : customerData.VAT_ID?.length && countryData?.eu
      ? "Steuerpflicht des Leistungsempfängers - Reverse charge..."
      : "Die Leistung ist lt. § 3a (2) UStG in Deutschland nicht steuerbar.";

  const customFields = [
    { name: "Name", value: customerData.customerShowName },
    ...(!!customerData?.BILLING_ID
      ? [{ name: "Debitor ID", value: customerData.BILLING_ID }]
      : []),
    ...(customerData.VAT_ID?.length
      ? [{ name: "VAT ID", value: customerData.VAT_ID }]
      : []),
  ];

  return { footer: footerText, custom_fields: customFields };
}

const uniqueItems = (
  items: ICartItem[]
): {
  PRODUCT: string;
  OT_PRODUCT_ID: string;
  OT_PRODUCT_TYPE: string;
  OT_PRODUCT_NAME: string;
  OT_PRODUCT_ITEMS_COUNT: number;
  PRODUCT_ID: string;
  PRICE: number;
  PR_PRODUCT_ID: string | null;
  PRODUCT_QTY: number;
}[] =>
  Object.values(
    items.reduce(
      (
        acc,
        {
          PRODUCT,
          PRODUCT_ID,
          PRICE,
          PR_PRODUCT_ID,
          OT_PRODUCT_ID,
          OT_PRODUCT_TYPE,
          OT_PRODUCT_NAME,
          OT_PRODUCT_ITEMS_COUNT,
        }
      ) => {
        // Create a unique key for each product entry
        const key = `${PRODUCT}-${PR_PRODUCT_ID || "NULL"}`;

        acc[key] = acc[key] || {
          PRODUCT,
          PRODUCT_ID,
          PRICE,
          PR_PRODUCT_ID,
          OT_PRODUCT_ID,
          OT_PRODUCT_TYPE,
          OT_PRODUCT_NAME,
          OT_PRODUCT_ITEMS_COUNT,
          PRODUCT_QTY: 0,
        };
        acc[key].PRODUCT_QTY++;
        return acc;
      },
      {} as {
        [key: string]: {
          PRODUCT: string;
          OT_PRODUCT_ID: string;
          OT_PRODUCT_TYPE: string;
          OT_PRODUCT_NAME: string;
          OT_PRODUCT_ITEMS_COUNT: number;
          PRODUCT_ID: string;
          PRICE: number;
          PR_PRODUCT_ID: string | null;
          PRODUCT_QTY: number;
        };
      }
    )
  );

// Function to create event data
export function createEventData(total: number, cartItems: ICartItem[]) {
  return {
    value: total,
    currency: "EUR",
    items: uniqueItems(cartItems).map((item) => ({
      item_id: item?.PRODUCT_ID ?? item?.OT_PRODUCT_ID,
      item_name: item?.PRODUCT ?? getCartProductName(item as any),
      currency: "EUR",
      price: item.PRICE,
      quantity: item.PRODUCT_QTY,
    })),
  };
}

export const createStripeLineItems = (
  items: ICartItem[],
  lang: "en" | "de"
): {
  price_data: {
    currency: string;
    product_data: {
      name: string;
    };
    unit_amount: number;
  };
  quantity: number;
  tax_rates: string[];
}[] => {
  const accumulatedItems = items.reduce((acc, item) => {
    const key = item.IS_OT_PRODUCT
      ? item.OT_PRODUCT_ID
      : `${item.PRODUCT_ID}-${item.PR_PRODUCT_ID || "NULL"}`;
    const price = item.PRICE + item.EXTRAS_PRICE;
    const name =
      item.PRODUCT +
      (item.EXTENDED_CONTENT
        ? ` (${ORDER_EXTRAS_TITLES[lang].EXTENDED_CONTENT})`
        : "") +
      (item.TEXT_APPROVAL
        ? ` (${ORDER_EXTRAS_TITLES[lang].TEXT_APPROVAL})`
        : "") +
      (item.EXPLICIT_CONTENT
        ? ` (${ORDER_EXTRAS_TITLES[lang].EXPLICIT_CONTENT})`
        : "");

    let priceData = {};

    if (item.IS_OT_PRODUCT) {
      priceData = {
        price: config.stripePublishableKey?.includes("_test_")
          ? item.OT_PRODUCT_STRIPE_TEST_ID
          : item.OT_PRODUCT_STRIPE_ID,
      };
    } else {
      priceData = {
        price_data: {
          currency: "eur",
          product_data: {
            name: name,
          },
          unit_amount: Math.round(price * 100),
        },
      };
    }

    acc[key] = acc[key] || {
      ...priceData,
      quantity: 0,
      tax_rates: [config.taxRate ?? ""],
    };
    acc[key].quantity++;
    return acc;
  }, {} as { [key: string]: { price_data: { currency: string; product_data: { name: string }; unit_amount: number }; quantity: number; tax_rates: string[] } });

  return Object.values(accumulatedItems);
};

export function getTaxExemptStatus(
  countryData: ICountry | null,
  customer: any
) {
  if (
    countryData?.country_name === "Germany" ||
    countryData?.country_name === "DE"
  )
    return "none";
  if (!countryData?.eu && !customer.VAT_ID?.length) return "exempt";
  return customer.VAT_ID?.length
    ? countryData?.eu
      ? "reverse"
      : "exempt"
    : "none";
}

export function formatCustomerName(fname: string, lname: string) {
  const fullname = `${fname} ${lname}`;
  return fullname.length > 30 ? `${fname?.charAt(0)}. ${lname}` : fullname;
}

export async function handleStripeCustomer(
  customer: any,
  countryData: ICountry | null
) {
  let returnData: {
    customerStripeId: null | string;
    billingId: null | number;
  } = { customerStripeId: null, billingId: null };

  if (customer.STRIPE_CUST_ID) {
    let [customerLatest, billingId] = await Promise.all([
      stripe.customers.retrieve(customer.STRIPE_CUST_ID),
      handleBillingId(customer),
    ]);

    const invoiceData = createInvoiceData(countryData, {
      customerShowName: formatCustomerName(customer?.FNAME, customer?.LNAME),
      VAT_ID: customer.VAT_ID,
      BILLING_ID: billingId,
    });

    let updates: Stripe.CustomerUpdateParams = {
      tax_exempt: getTaxExemptStatus(countryData, customer),
      preferred_locales: [customer.LANGUAGE],
      invoice_settings: invoiceData,
    };

    // if (
    //   // @ts-ignore
    //   !!customerLatest?.preferred_locales &&
    //   // @ts-ignore
    //   !customerLatest?.preferred_locales?.length
    // ) {
    //   updates = {
    //     ...updates,
    // preferred_locales: [customer.LANGUAGE],
    //   };
    // }

    if (
      // @ts-ignore
      !!!customerLatest?.metadata?.DEBTOR_ID ||
      // @ts-ignore
      customerLatest?.metadata?.DEBTOR_ID !== billingId
    ) {
      updates = {
        ...updates,
        metadata: {
          // @ts-ignore
          ...customerLatest?.metadata,
          BILLING_ID: billingId,
          DEBTOR_ID: billingId,
        },
      };
    }

    await stripe.customers.update(customer.STRIPE_CUST_ID, updates);

    returnData = {
      billingId,
      customerStripeId: customer.STRIPE_CUST_ID,
    };
    return returnData;
  }

  let [findCustomer, billingId] = await Promise.all([
    stripe.customers.list({
      email: customer.EMAIL,
      limit: 1,
    }),
    handleBillingId(customer),
  ]);

  if (findCustomer.data.length) {
    await supabaseAdmin
      .from("customers")
      .upsert({ ...customer, STRIPE_CUST_ID: findCustomer.data[0].id });

    if (!!!findCustomer.data[0]?.metadata?.DEBTOR_ID) {
      await stripe.customers.update(findCustomer.data[0].id, {
        metadata: {
          ...findCustomer.data[0]?.metadata,
          BILLING_ID: billingId,
          DEBTOR_ID: billingId,
        },
      });
    }

    if (
      !!!findCustomer.data[0]?.invoice_settings?.custom_fields &&
      !!customer?.FNAME
    ) {
      const invoiceData = createInvoiceData(countryData, {
        customerShowName: formatCustomerName(customer?.FNAME, customer?.LNAME),
        VAT_ID: customer.VAT_ID,
        BILLING_ID: billingId,
      });

      await stripe.customers.update(findCustomer.data[0].id, {
        invoice_settings: invoiceData,
      });
    }

    returnData = {
      billingId,
      customerStripeId: findCustomer.data[0].id,
    };
    return returnData;
  }

  const customerData: Stripe.CustomerCreateParams = {
    email: customer.EMAIL,
    name: customer.COMPANY ?? `${customer.FNAME} ${customer.LNAME}`,
    preferred_locales: [customer?.LANGUAGE],
    address: {
      city: customer.CITY,
      postal_code: customer.POSTAL_CODE,
      country: countryData?.country_code,
      line1: customer.ADDRESS,
    },
    metadata: {
      CUSTOMER_ID: customer.ID,
      COMPANY: customer.COMPANY,
      VAT_ID: customer.VAT_ID,
      BILLING_ID: billingId,
      DEBTOR_ID: billingId,
    },
    tax_exempt: getTaxExemptStatus(countryData, customer),
    invoice_settings: createInvoiceData(countryData, {
      customerShowName: formatCustomerName(customer?.FNAME, customer?.LNAME),
      VAT_ID: customer.VAT_ID,
      BILLING_ID: billingId,
    }),
  };

  const stripeCustomer = await stripe.customers.create(customerData);

  await supabaseAdmin
    .from("customers")
    .upsert({ ...customer, STRIPE_CUST_ID: stripeCustomer.id });

  returnData = {
    billingId,
    customerStripeId: stripeCustomer.id,
  };
  return returnData;
}

export async function handleBillingId(customer: any) {
  let billingId: number;

  if (!!customer.BILLING_ID) {
    billingId = customer.BILLING_ID;
  } else {
    let highestBillingId = await supabaseAdmin
      .from("customers")
      .select("BILLING_ID")
      .order("BILLING_ID", { ascending: false })
      .gt("BILLING_ID", 14200)
      .limit(1)
      .maybeSingle();

    if (highestBillingId?.data?.BILLING_ID) {
      billingId = highestBillingId.data?.BILLING_ID + 1;
    } else {
      billingId = 14201;
    }

    await supabaseAdmin
      .from("customers")
      .update({ BILLING_ID: billingId })
      .match({ ID: customer.ID });
  }

  return billingId;
}

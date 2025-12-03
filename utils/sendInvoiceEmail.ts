import MailGun from "@/utils/mailgun";
import stripe from "./stripe";
import { templateNameByLang } from "./functions";

export const sendInvoiceEmail = async (
  sessionId: string,
  BILLING_EMAIL: string,
  LANGUAGE: string
) => {
  try {
    console.log("Sending invoice email...");

    // Skip Stripe API calls for balance-only transactions
    if (sessionId === "SKIP-SESSION") {
      console.log("Skipping invoice email for balance-only transaction");
      return;
    }

    const session = await stripe.checkout.sessions.retrieve(
      sessionId as string
    );

    if (session?.payment_status === "paid") {
      const paymentIntentId = session.payment_intent;

      if (paymentIntentId) {
        const paymentIntent = await stripe.paymentIntents.retrieve(
          paymentIntentId as string
        );

        const invoiceId = (paymentIntent as any).invoice as string | null;

        if (invoiceId && typeof invoiceId === "string") {
          const invoice = await stripe.invoices?.retrieve(invoiceId);
          const invoiceUrl = invoice?.hosted_invoice_url;

          if (invoiceUrl && BILLING_EMAIL && LANGUAGE) {
            const mailData = {
              from: "Linkbroker Support <postmaster@mail.linkbroker.de>",
              to: BILLING_EMAIL,
              template: templateNameByLang("billing invoice", LANGUAGE),
              "h:X-Mailgun-Variables": JSON.stringify({
                invoice_url: invoiceUrl,
              }),
            };
            MailGun.messages().send(mailData);
          }

          return;
        }
      }
    }
  } catch (error) {
    console.error("Error sending invoice email", error);
  }
};

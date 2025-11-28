export const DisavowFaqs = [
  {
    question: "faq_upload_q",
    answer: "faq_upload_a",
  },
  {
    question: "faq_when_q",
    answer: "faq_when_a",
  },
  {
    question: "faq_duration_q",
    answer: "faq_duration_a",
  },
  {
    question: "faq_harm_q",
    answer: "faq_harm_a",
  },
  {
    question: "faq_regular_q",
    answer: "faq_regular_a",
  },
  {
    question: "faq_mistake_q",
    answer: "faq_mistake_a",
  },
];

import config from "@/utils/config";

export const DisavowPrice = 199;

export const DisavowPriceId =
  config.stripePublishableKey.includes("_test_")
    ? "price_1QgtVhGbsEKaTkEUXMIwZKqQ"
    : "price_1QgtXuGbsEKaTkEUkB2Cm2Mk";

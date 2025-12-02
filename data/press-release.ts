import config from "@/utils/config";

export const PressReleaseFaqs = [
  {
    question: "faq_benefits_q",
    answer: "faq_benefits_a",
  },
  {
    question: "faq_who_q",
    answer: "faq_who_a",
  },
  {
    question: "faq_backlinks_q",
    answer: "faq_backlinks_a",
  },
  {
    question: "faq_writer_q",
    answer: "faq_writer_a",
  },
  {
    question: "faq_approve_q",
    answer: "faq_approve_a",
  },
  {
    question: "faq_diy_q",
    answer: "faq_diy_a",
  },
];

export const PR_TOPICS = [
  "Car | Transport",
  "Garden | Construction | Housing",
  "Education | Career | Training",
  "Computer | Information | Telecommunications",
  "Property",
  "Trade | Services",
  "Art | Culture",
  "Media | Communications",
  "Medical | Health | Wellness",
  "Law | Politics | Society",
  "Science | Research | Technology",
  "Sports | Events",
  "Tourism | Travel",
  "Environment | Energy",
  "Business | Economy | Finance",
  "Fashion | Trends | Lifestyle",
  "IT | New Media | Software",
  "Internet | Ecommerce",
  "Logistics | Transport",
  "Advertising | Marketing | Consulting | Market Rese",
  "Leisure | Entertainment | Miscellaneous",
  "Clubs | Associations",
  "Electronics",
  "Engineering",
  "Family | Children | Home",
  "Eat | Drinks",
];

export const PR_TYPES = [
  "Company News",
  "Tips / Advice",
  "New Releases",
  "Articles",
  "Personnel",
  "Fair information",
  "Other",
];

export const PR_LANGUAGE = ["English", "German"];

export const PressReleasePrice = 249;

export const PressReleasePriceId = config.stripePublishableKey.includes(
  "_test_",
)
  ? "price_1Qo3KBGbsEKaTkEUCqgrKx85"
  : "price_1Qo3JPGbsEKaTkEU63JnT9qA";

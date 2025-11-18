import config from "@/utils/config";

export const PressReleaseFaqs = [
  {
    question: "What are the benefits of a press release?",
    answer:
      "Press releases increase visibility, reach, and branding while improving SEO and media presence. They help build trust and position your business as an industry expert.",
  },
  {
    question: "Who should use a press release?",
    answer:
      "Companies, startups, e-commerce shops, and experts who want to announce news, product launches, or events. It's especially useful for brands looking to strengthen their online reputation.",
  },
  {
    question: "Do press releases generate backlinks?",
    answer:
      "Yes, publications on news portals provide valuable NoFollow links. These can still help drive traffic, boost brand awareness, and contribute to a natural link profile.",
  },
  {
    question: "Who writes the press release?",
    answer:
      "Our PR and SEO experts craft a professional, media-ready press release. The content is optimized for both readers and search engines.",
  },
  {
    question: "Can I approve the text before publication?",
    answer:
      "Yes, you will receive a draft for approval and can request changes. The press release will only be published after your final confirmation.",
  },
  {
    question: "Can I write my own press release?",
    answer:
      "Yes, you can provide your own text, and we will handle the distribution. If needed, we can review and optimize your content for maximum impact.",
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

export const PressReleasePriceId =
  config.stripePublishableKey.includes("_test_")
    ? "price_1Qo3KBGbsEKaTkEUCqgrKx85"
    : "price_1Qo3JPGbsEKaTkEU63JnT9qA";

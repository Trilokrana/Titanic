export const DisavowFaqs = [
  {
    question: "How do I upload the disavow file to Google Search Console?",
    answer:
      "After booking, you will receive a step-by-step guide on how to upload the file to Google Search Console and further optimize your link profile. If you have any questions, we're happy to help!",
  },
  {
    question: "When should I use the Disavow Tool?",
    answer:
      "You should only use the tool if your link profile contains harmful or spam links that damage your ranking. If you're unsure, we can help with an analysis.",
  },
  {
    question:
      "How long does it take for the disavowed links to stop affecting my ranking?",
    answer:
      "Google takes a few days to weeks to process the file. After that, the disavowed links will no longer be considered for ranking.",
  },
  {
    question: "Can the Disavow Tool harm my ranking?",
    answer:
      "No, if used correctly. It is important to disavow only toxic links. However, incorrect or excessive disavowing can lead to valuable links being ignored as well.",
  },
  {
    question: "Should I regularly upload a new disavow file?",
    answer:
      "Yes, it is advisable to check your backlink profile regularly. If new harmful links appear, you can upload an updated file.",
  },
  {
    question: "What happens if I accidentally disavow good links?",
    answer:
      "If a mistake happens, you can upload a new disavow file that removes the mistakenly disavowed links. The previous file will then be overwritten.",
  },
];

import config from "@/utils/config";

export const DisavowPrice = 199;

export const DisavowPriceId =
  config.stripePublishableKey.includes("_test_")
    ? "price_1QgtVhGbsEKaTkEUXMIwZKqQ"
    : "price_1QgtXuGbsEKaTkEUkB2Cm2Mk";

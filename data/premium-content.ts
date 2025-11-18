export const CmsUploadPrice = 39;
export const InfographicCreationPrice = 59;
// export const CmsUploadPrice = 29.25;
// export const InfographicCreationPrice = 44.25;
// export const OG_CmsUploadPrice = 39;
// export const OG_InfographicCreationPrice = 59;

export interface IPremiumContentPlans {
  plans: {
    title: string;
    price: number | string;
    textsPerMonth: number | string;
  }[];
  details: {
    group: string;
    data: {
      title: string;
      tooltip?: string;
      values: {
        primaryText?: string;
        secondaryText?: string;
        available?: boolean;
      }[];
    }[];
  }[];
}

export const ContentPriceIds = {
  dev: {
    START: "price_1Rr6WxGbsEKaTkEUC8fAar6Y",
    GROW: "price_1QHWDQGbsEKaTkEUws5jl5D1",
    SCALE: "price_1QHWDkGbsEKaTkEU5tkxhtms",
    CMS_UPLOAD: "price_1QHWEAGbsEKaTkEUn1ke5y1q",
    INFOGRAPHIC_CREATION: "price_1QHWEPGbsEKaTkEUBhnSCz8X",
  },
  live: {
    START: "price_1Rr6W2GbsEKaTkEUMR0RiU40",
    GROW: "price_1Q4Gu9GbsEKaTkEUMGw95Wtt",
    SCALE: "price_1Q4GuRGbsEKaTkEUSY2nisIN",
    CMS_UPLOAD: "price_1QHWAlGbsEKaTkEUm62WjrhG",
    INFOGRAPHIC_CREATION: "price_1QHWBJGbsEKaTkEU6zV2yAz8",
  },
};

export const PremiumContentPlans: IPremiumContentPlans = {
  plans: [
    { title: "START", price: 349, textsPerMonth: 2 },
    { title: "GROW", price: 649, textsPerMonth: 4 },
    { title: "SCALE", price: 1199, textsPerMonth: 8 },
    { title: "ENTERPRISE", price: "ab 1299€", textsPerMonth: "Personalised" },
  ],
  details: [
    {
      group: "FEATURES",
      data: [
        {
          title: "Onboarding",
          tooltip:
            "During onboarding, our SEO experts will work with you to identify your website's potential and set the foundation for your content strategy, which will be further developed in detail.",
          values: [
            {
              primaryText: "30 Min. Videocall",
              secondaryText: "to kick-off",
              available: true,
            },
            {
              primaryText: "30 Min. Videocall",
              secondaryText: "to kick-off",
              available: true,
            },
            {
              primaryText: "30 Min. Videocall",
              secondaryText: "to kick-off",
              available: true,
            },
            {
              primaryText: "Personalised",
              secondaryText: "Personalised",
              available: true,
            },
          ],
        },
        {
          title: "Plagiarism Check",
          tooltip:
            "Every text is checked for plagiarism, which typically confirms a uniqueness of 100%.",
          values: [
            {
              primaryText: "Unique",
              secondaryText: "Ø 100%",
              available: true,
            },
            {
              primaryText: "Unique",
              secondaryText: "Ø 100%",
              available: true,
            },
            {
              primaryText: "Unique",
              secondaryText: "Ø 100%",
              available: true,
            },
            {
              primaryText: "Unique",
              secondaryText: "Ø 100%",
              available: true,
            },
          ],
        },
        {
          title: "Content Plan",
          tooltip:
            "Our SEO experts will create a tailored content plan based on your preferences. During the onboarding call, you can voice all your requests directly.",
          values: [
            {
              primaryText: "Included",
              secondaryText: "alle 6 Monate",
              available: true,
            },
            {
              primaryText: "Included",
              secondaryText: "alle 3 Monate",
              available: true,
            },
            {
              primaryText: "Included",
              secondaryText: "Personalised",
              available: true,
            },
            {
              primaryText: "Included",
              secondaryText: "Personalised",
              available: true,
            },
          ],
        },
        {
          title: "Infographic",
          tooltip:
            "We will create a custom infographic that Google loves, helping you achieve better rankings in search results.",
          values: [
            {
              primaryText: "Included",
              secondaryText: "1x per text",
            },
            {
              primaryText: "Included",
              secondaryText: "1x per text",
            },
            {
              primaryText: "Included",
              secondaryText: "1x per text",
            },
            {
              primaryText: "Included",
              secondaryText: "Personalised",
            },
          ],
        },
        {
          title: "Technical Audit",
          tooltip:
            "We continuously monitor your website from a technical perspective, ensuring you're promptly notified of any critical errors or issues. This way, your website remains fully functional and optimised at all times.",
          values: [
            {
              primaryText: "Included",
              secondaryText: "weekly",
              available: false,
            },
            {
              primaryText: "Included",
              secondaryText: "weekly",
              available: true,
            },
            {
              primaryText: "Included",
              secondaryText: "weekly",
              available: true,
            },
            {
              primaryText: "Included",
              secondaryText: "daily",
              available: true,
            },
          ],
        },
        {
          title: "Performance Report",
          tooltip:
            "We track the performance of your published articles, giving you clear insights into the effectiveness of your SEO efforts. This allows you to see which strategies are working and make informed decisions for future content.",
          values: [
            {
              primaryText: "Included",
              secondaryText: "Jederzeit abrufbar",
              available: false,
            },
            {
              primaryText: "Included",
              secondaryText: "Jederzeit abrufbar",
              available: false,
            },
            {
              primaryText: "Included",
              secondaryText: "Jederzeit abrufbar",
              available: true,
            },
            {
              primaryText: "Included",
              secondaryText: "Jederzeit abrufbar",
              available: true,
            },
          ],
        },
        {
          title: "SEO Expert Support",
          tooltip:
            "Your personal SEO expert is available (depending on your plan) for a 30-minute strategy call each month. This allows you to regularly address any questions, discuss new actions, and continuously optimise your SEO strategy.",
          values: [
            {
              primaryText: "30 Min. Videocall",
              secondaryText: "per month",
              available: false,
            },
            {
              primaryText: "30 Min. Videocall",
              secondaryText: "per month",
              available: false,
            },
            {
              primaryText: "30 Min. Videocall",
              secondaryText: "per month",
              available: true,
            },
            {
              primaryText: "Personalised",
              secondaryText: "per month",
              available: true,
            },
          ],
        },
      ],
    },
    {
      group: "Search Engine Optimization",
      data: [
        {
          title: "Keyword Research",
          tooltip:
            "Before creating the content, we conduct a detailed keyword research on your chosen topic. This ensures that your text is optimised for search engines and achieves relevant Google rankings more quickly.",
          values: [
            {
              available: true,
            },
            {
              available: true,
            },
            {
              available: true,
            },
            {
              available: true,
            },
          ],
        },
        {
          title: "Keyword Density",
          tooltip:
            "We carefully monitor the optimal keyword density in every text to ensure that your content ranks as highly as possible on Google and delivers visible results more quickly.",
          values: [
            {
              available: true,
            },
            {
              available: true,
            },
            {
              available: true,
            },
            {
              available: true,
            },
          ],
        },
        {
          title: "Meta Title/Description",
          tooltip:
            "We craft meta titles and descriptions based on our keyword research to ensure your content is highly visible on Google and ranks quickly in top positions.",
          values: [
            {
              available: true,
            },
            {
              available: true,
            },
            {
              available: true,
            },
            {
              available: true,
            },
          ],
        },
        {
          title: "Image ALT Tags",
          tooltip:
            "We define ALT tags for all images in your content to boost visibility in Google's image search and enhance overall SEO rankings.",
          values: [
            {
              available: true,
            },
            {
              available: true,
            },
            {
              available: true,
            },
            {
              available: true,
            },
          ],
        },
        {
          title: "Rich Text",
          tooltip:
            "We enhance your content with formatting elements such as bold text, internal and external links, tables, lists, and quotes. These structured elements improve readability and user experience, benefiting both your audience and search engine rankings.",
          values: [
            {
              available: true,
            },
            {
              available: true,
            },
            {
              available: true,
            },
            {
              available: true,
            },
          ],
        },
        {
          title: "Keyword Intersect",
          tooltip:
            "Using Keyword Intersect, we thoroughly analyse the top 10 Google results for your keyword—including keywords, writing style, headlines, word count, images, and more. Based on this analysis, we craft your content to ensure it ranks even higher in organic search results.",
          values: [
            {
              available: false,
            },
            {
              available: true,
            },
            {
              available: true,
            },
            {
              available: true,
            },
          ],
        },
        {
          title: "External Links",
          tooltip:
            "External links and source citations are crucial for SEO-optimised content. We only link to highly relevant and authoritative websites to enhance your content's relevance and build your own authority.",
          values: [
            {
              available: false,
            },
            {
              available: false,
            },
            {
              available: true,
            },
            {
              available: true,
            },
          ],
        },
        {
          title: "Internal Links",
          tooltip:
            "Internal links seamlessly connect your content, enhancing both user experience and your Google ranking.",
          values: [
            {
              available: false,
            },
            {
              available: false,
            },
            {
              available: false,
            },
            {
              available: true,
            },
          ],
        },
        {
          title: "Proofreading/Editing",
          tooltip:
            "Error-free texts are essential for a professional appearance and strong Google rankings. That's why we meticulously proofread every text before it's published.",
          values: [
            {
              available: false,
            },
            {
              available: false,
            },
            {
              available: false,
            },
            {
              available: true,
            },
          ],
        },
      ],
    },
    {
      group: "Contract",
      data: [
        {
          title: "Minimum Contract Duration",
          tooltip:
            "Short and flexible: Our minimum contract duration is just one month - allowing you to stay flexible and test our services risk-free.",
          values: [
            {
              primaryText: "1 Month",
            },
            {
              primaryText: "1 Month",
            },
            {
              primaryText: "1 Month",
            },
            {
              primaryText: "Personalised",
            },
          ],
        },
        {
          title: "Notice Period",
          tooltip:
            "Our cancellation notice period is 14 days before the end of the month - simple and transparent, so you remain flexible at all times.",
          values: [
            {
              primaryText: "14 days' notice before the end of the month",
            },
            {
              primaryText: "14 days' notice before the end of the month",
            },
            {
              primaryText: "14 days' notice before the end of the month",
            },
            {
              primaryText: "Personalised",
            },
          ],
        },
      ],
    },
    {
      group: "ADD-ONS",
      data: [
        {
          title: "Content Integration",
          tooltip:
            "For an additional fee of €39 per text, we will take care of uploading the content directly into your CMS - so you can relax and leave it to us.",
          values: [
            {
              primaryText: "39€ (optional)",
              secondaryText: "per Text",
            },
            {
              primaryText: "39€ (optional)",
              secondaryText: "per Text",
            },
            {
              primaryText: "39€ (optional)",
              secondaryText: "per Text",
            },
            {
              primaryText: "Personalised",
              secondaryText: "per Text",
            },
          ],
        },
        {
          title: "Infographic (1x per text)",
          tooltip:
            "For €59 per text, we will create a custom infographic that Google loves, helping you achieve better rankings in search results.",
          values: [
            {
              primaryText: "59€ (optional)",
              secondaryText: "per Infographic",
            },
            {
              primaryText: "59€ (optional)",
              secondaryText: "per Infographic",
            },
            {
              primaryText: "59€ (optional)",
              secondaryText: "per Infographic",
            },
            {
              primaryText: "Personalised",
              secondaryText: "per Infographic",
            },
          ],
        },
      ],
    },
  ],
};

export const PremiumContentFaqs = [
  {
    question: "Is ChatGPT used for content creation?",
    answer:
      "Our content creators use AI to assist with research and writing the texts. However, the content is not comparable to ChatGPT-generated texts.",
  },
  {
    question: "How do AI detectors assess the content?",
    answer:
      "It always depends on which AI detector you use. We use GPTzero and usually get values that identify around 5-40% AI-generated content.",
  },
  {
    question: "Can you be penalised by Google?",
    answer:
      "No, our content will definitely not be penalized by Google - there's no reason for that. Those who publish a lot of AI content in a short period of time are the ones who get penalised.",
  },
  {
    question: "How long is the contract duration?",
    answer:
      "You can cancel your subscription at any time, without any further obligations. Please inform us via Live Chat or simply cancel it yourself in your dashboard.",
  },
  {
    question: "Can I specify the topics for the texts?",
    answer:
      "Of course! During your onboarding call, feel free to have all the topics and keywords you'd like ready - we'll be happy to incorporate them into the content plan!",
  },
  {
    question: "What happens if I don't like the texts?",
    answer:
      "If you're not satisfied with the quality of our texts, you can cancel within 7 days after receiving the first text and get a full refund!",
  },
];

export const PremiumContentMeetLinkEN =
  "https://calendly.com/d/cnjh-cvr-zk6/premium-content-consultation";

export const PremiumContentMeetLinkDE =
  "https://calendly.com/d/cnjw-jzr-9qg/premium-content-beratungsgesprach";

export const getTitle = (
  plan: string,
  cmsUpload = false,
  infographicCreation = false
) => {
  let name = `Premium Content - ${plan}`;

  if (cmsUpload) {
    name += " (Include Text Publishment)";
  }
  if (infographicCreation) {
    name += " (Include Infographic Content)";
  }

  return name;
};

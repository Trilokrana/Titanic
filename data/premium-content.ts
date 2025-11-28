export const CmsUploadPrice = 39;
export const InfographicCreationPrice = 59;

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
    { title: "ENTERPRISE", price: "price_enterprise", textsPerMonth: "Personalised" },
  ],
  details: [
    {
      group: "group_features",
      data: [
        {
          title: "title_onboarding",
          tooltip: "tooltip_onboarding",
          values: [
            { primaryText: "val_30_min_call", secondaryText: "val_to_kick_off", available: true },
            { primaryText: "val_30_min_call", secondaryText: "val_to_kick_off", available: true },
            { primaryText: "val_30_min_call", secondaryText: "val_to_kick_off", available: true },
            { primaryText: "Personalised", secondaryText: "Personalised", available: true },
          ],
        },
        {
          title: "title_plagiarism",
          tooltip: "tooltip_plagiarism",
          values: [
            { primaryText: "val_unique", secondaryText: "val_100_percent", available: true },
            { primaryText: "val_unique", secondaryText: "val_100_percent", available: true },
            { primaryText: "val_unique", secondaryText: "val_100_percent", available: true },
            { primaryText: "val_unique", secondaryText: "val_100_percent", available: true },
          ],
        },
        {
          title: "title_content_plan",
          tooltip: "tooltip_content_plan",
          values: [
            { primaryText: "val_included", secondaryText: "val_every_6_months", available: true },
            { primaryText: "val_included", secondaryText: "val_every_3_months", available: true },
            { primaryText: "val_included", secondaryText: "Personalised", available: true },
            { primaryText: "val_included", secondaryText: "Personalised", available: true },
          ],
        },
        {
          title: "title_infographic",
          tooltip: "tooltip_infographic",
          values: [
            { primaryText: "val_included", secondaryText: "val_1x_per_text" },
            { primaryText: "val_included", secondaryText: "val_1x_per_text" },
            { primaryText: "val_included", secondaryText: "val_1x_per_text" },
            { primaryText: "val_included", secondaryText: "Personalised" },
          ],
        },
        {
          title: "title_tech_audit",
          tooltip: "tooltip_tech_audit",
          values: [
            { primaryText: "val_included", secondaryText: "val_weekly", available: false },
            { primaryText: "val_included", secondaryText: "val_weekly", available: true },
            { primaryText: "val_included", secondaryText: "val_weekly", available: true },
            { primaryText: "val_included", secondaryText: "val_daily", available: true },
          ],
        },
        {
          title: "title_performance",
          tooltip: "tooltip_performance",
          values: [
            { primaryText: "val_included", secondaryText: "val_anytime", available: false },
            { primaryText: "val_included", secondaryText: "val_anytime", available: false },
            { primaryText: "val_included", secondaryText: "val_anytime", available: true },
            { primaryText: "val_included", secondaryText: "val_anytime", available: true },
          ],
        },
        {
          title: "title_seo_support",
          tooltip: "tooltip_seo_support",
          values: [
            { primaryText: "val_30_min_call", secondaryText: "val_per_month", available: false },
            { primaryText: "val_30_min_call", secondaryText: "val_per_month", available: false },
            { primaryText: "val_30_min_call", secondaryText: "val_per_month", available: true },
            { primaryText: "Personalised", secondaryText: "val_per_month", available: true },
          ],
        },
      ],
    },
    {
      group: "group_seo",
      data: [
        {
          title: "title_kw_research",
          tooltip: "tooltip_kw_research",
          values: [{ available: true }, { available: true }, { available: true }, { available: true }],
        },
        {
          title: "title_kw_density",
          tooltip: "tooltip_kw_density",
          values: [{ available: true }, { available: true }, { available: true }, { available: true }],
        },
        {
          title: "title_meta",
          tooltip: "tooltip_meta",
          values: [{ available: true }, { available: true }, { available: true }, { available: true }],
        },
        {
          title: "title_alt_tags",
          tooltip: "tooltip_alt_tags",
          values: [{ available: true }, { available: true }, { available: true }, { available: true }],
        },
        {
          title: "title_rich_text",
          tooltip: "tooltip_rich_text",
          values: [{ available: true }, { available: true }, { available: true }, { available: true }],
        },
        {
          title: "title_kw_intersect",
          tooltip: "tooltip_kw_intersect",
          values: [{ available: false }, { available: true }, { available: true }, { available: true }],
        },
        {
          title: "title_external_links",
          tooltip: "tooltip_external_links",
          values: [{ available: false }, { available: false }, { available: true }, { available: true }],
        },
        {
          title: "title_internal_links",
          tooltip: "tooltip_internal_links",
          values: [{ available: false }, { available: false }, { available: false }, { available: true }],
        },
        {
          title: "title_proofreading",
          tooltip: "tooltip_proofreading",
          values: [{ available: false }, { available: false }, { available: false }, { available: true }],
        },
      ],
    },
    {
      group: "group_contract",
      data: [
        {
          title: "title_min_duration",
          tooltip: "tooltip_min_duration",
          values: [{ primaryText: "val_1_month" }, { primaryText: "val_1_month" }, { primaryText: "val_1_month" }, { primaryText: "Personalised" }],
        },
        {
          title: "title_notice_period",
          tooltip: "tooltip_notice_period",
          values: [{ primaryText: "val_notice_period" }, { primaryText: "val_notice_period" }, { primaryText: "val_notice_period" }, { primaryText: "Personalised" }],
        },
      ],
    },
    {
      group: "group_addons",
      data: [
        {
          title: "title_content_integration",
          tooltip: "tooltip_content_integration",
          values: [
            { primaryText: "val_39_opt", secondaryText: "val_per_text" },
            { primaryText: "val_39_opt", secondaryText: "val_per_text" },
            { primaryText: "val_39_opt", secondaryText: "val_per_text" },
            { primaryText: "Personalised", secondaryText: "val_per_text" },
          ],
        },
        {
          title: "title_infographic_addon",
          tooltip: "tooltip_infographic_addon",
          values: [
            { primaryText: "val_59_opt", secondaryText: "val_per_infographic" },
            { primaryText: "val_59_opt", secondaryText: "val_per_infographic" },
            { primaryText: "val_59_opt", secondaryText: "val_per_infographic" },
            { primaryText: "Personalised", secondaryText: "val_per_infographic" },
          ],
        },
      ],
    },
  ],
};

export const PremiumContentFaqs = [
  { question: "faq_chatgpt_q", answer: "faq_chatgpt_a" },
  { question: "faq_detectors_q", answer: "faq_detectors_a" },
  { question: "faq_penalty_q", answer: "faq_penalty_a" },
  { question: "faq_contract_q", answer: "faq_contract_a" },
  { question: "faq_topics_q", answer: "faq_topics_a" },
  { question: "faq_dislike_q", answer: "faq_dislike_a" },
];

export const PremiumContentMeetLinkEN = "https://calendly.com/d/cnjh-cvr-zk6/premium-content-consultation";
export const PremiumContentMeetLinkDE = "https://calendly.com/d/cnjw-jzr-9qg/premium-content-beratungsgesprach";

export const getTitle = (plan: string, cmsUpload = false, infographicCreation = false) => {
  let name = `Premium Content - ${plan}`;
  if (cmsUpload) name += " (Include Text Publishment)";
  if (infographicCreation) name += " (Include Infographic Content)";
  return name;
};
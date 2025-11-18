type LeadStage = "COLD" | "WARM" | "HOT";

type EmailEvalResult = {
  points: number;
  email_flows: string[];
  stage: LeadStage;
};

export function evaluateLead(customer: {
  COMPANY_TYPE: string;
  SEO_TOOLS_USED: string;
  SEO_KNOWLEDGE: string;
  INTERESTS: string[];
  NEW_BUDGET: string;
}): EmailEvalResult {
  let points = 0;
  const email_flows = new Set<string>();

  const companyMap: Record<string, { points: number; flow?: string }> = {
    "PUBLISHER/MEDIA_COMPANY": { points: 0, flow: "Publisher-Flow" },
    LOCAL_BUSINESS: { points: 5, flow: "Local Business Flow" },
    ECOMMERCE: { points: 15, flow: "E-Commerce-Flow" },
    SAAS: { points: 20, flow: "SaaS-Flow" },
    "AGENCY/FREELANCER": { points: 30, flow: "Agency Flow" },
    OTHER: { points: 5 },
  };

  const budgetMap: Record<string, number> = {
    UP_TO_1000: 5,
    "1000_TO_3000": 10,
    "3000_TO_5000": 15,
    "5000_TO_10000": 20,
    "10000_TO_50000": 25,
    "50000_TO_100000": 30,
    MORE_THAN_100000: 30,
  };

  const knowledgeMap: Record<string, { points: number; flow?: string }> = {
    LOW: { points: 0, flow: "SEO Relevance Flow" },
    BASIC: { points: 5, flow: "SEO-Relevanz-Flow" },
    ADVANCED: { points: 15 },
    EXPERT: { points: 20 },
  };

  const toolsMap: Record<string, { points: number; flow?: string }> = {
    NONE: { points: 0, flow: "SEO-Tool-Flow" },
    FREE_TOOLS: { points: 10, flow: "SEO-Tool-Flow" },
    PAID_TOOLS: { points: 20 },
  };

  const interestMap: Record<string, string> = {
    SEO_CONTENT: "Premium-Content-Flow",
    BACKLINKS: "Backlink-Flow",
    LOCAL_SEO: "Local-SEO-Flow",
    DIGITAL_PR: "PR-Flow",
  };

  const c = companyMap[customer.COMPANY_TYPE];
  if (c) {
    points += c.points;
    if (c.flow) email_flows.add(c.flow);
  }

  points += budgetMap[customer.NEW_BUDGET] || 0;

  const k = knowledgeMap[customer.SEO_KNOWLEDGE];
  if (k) {
    points += k.points;
    if (k.flow) email_flows.add(k.flow);
  }

  const t = toolsMap[customer.SEO_TOOLS_USED];
  if (t) {
    points += t.points;
    if (t.flow) email_flows.add(t.flow);
  }

  for (const i of customer.INTERESTS || []) {
    const f = interestMap[i];
    if (f) email_flows.add(f);
  }

  const stage: LeadStage =
    points >= 51 ? "HOT" : points >= 21 ? "WARM" : "COLD";

  return {
    points,
    email_flows: Array.from(email_flows),
    stage,
  };
}

import axios from "axios";
import Database from "./db";
import { extractDomain } from "./functions";
import config from "@/utils/config";
import moment from "moment";
import { AhrefStops } from "@/data/ahref-stop";

type TCompetitor = {
  COMPETITOR: string;
  DOMAINS: string[];
};

type TGetRecommendedProductsMiniProps = {
  customerId: string;
  competitors: TCompetitor[];
  countries: string[];
  project: string;
};

const Ahref = async (endpoint: string, params = {}) => {
  try {
    return await axios.get("https://api.medijane.de/v3" + endpoint, {
      params,
      headers: {
        Accept: "application/json, application/xml",
        Authorization: `Bearer ${config.ahrefLinkfinderApiKey}`,
      },
    });
  } catch (err) {
    console.error("Ahref error:", endpoint, err);
    throw err; // or return a fallback object to avoid breaking caller code
  }
};

const calculateProductPoints = (
  product: any,
  totalCompetitors: number,
  matchedCompetitors: string[]
) => {
  let totalPoints = 0;

  // 1. Competitors match points
  const competitorsPoints =
    matchedCompetitors.length === totalCompetitors
      ? 40
      : (matchedCompetitors.length / totalCompetitors) * 40;
  totalPoints += competitorsPoints;

  // 2. RL_RATIO points (linear scale)
  const rlRatioPoints =
    product.RL_RATIO >= 26.54
      ? 10
      : product.RL_RATIO < 0.01
      ? 0
      : ((product.RL_RATIO - 0.01) / (26.54 - 0.01)) * 10;
  totalPoints += rlRatioPoints;

  // 3. TRAFFIC points (linear scale)
  const trafficPoints =
    product.TRAFFIC >= 25000
      ? 10
      : product.TRAFFIC < 1000
      ? 0
      : ((product.TRAFFIC - 1000) / (25000 - 1000)) * 10;
  totalPoints += trafficPoints;

  // 4. DR points
  const drPoints = product.DR > 100 ? 5 : (product.DR / 100) * 5;
  totalPoints += drPoints;

  return totalPoints;
};

const enrichProductMini = (product: any, competitors: any[]) => {
  const matchedCompetitors = new Set<string>();

  competitors.forEach((comp: any) => {
    comp.DOMAINS.forEach((domain: string) => {
      const d = domain?.toLowerCase?.();
      if (!d) return;
      if (
        product.EXTRACTED_DOMAIN?.toLowerCase?.() === d ||
        product.DOMAIN?.toLowerCase?.() === d
      ) {
        matchedCompetitors.add(comp.COMPETITOR);
      }
    });
  });

  return {
    ...product,
    COMPETITORS_MATCHED: Array.from(matchedCompetitors),
    RL_RATIO: product.RL_RATIO ?? 0,
  };
};

export const getRecommendedProductsMini = async ({
  customerId,
  competitors,
  countries,
  project,
}: TGetRecommendedProductsMiniProps) => {
  const queryParams = [customerId, countries, project];

  try {
    const query = `
      SELECT
          p."ID",
          p."DOMAIN",
          p."EXTRACTED_DOMAIN",
          p."NEW_CATEGORIES",
          p."NEW_TAGS",
          p."EXPLICIT_SUBJECTS_TEMP",
          p."RL_RATIO",
          COALESCE(th_last."TRAFFIC", p."TRAFFIC") AS "TRAFFIC",
          p."DR"
      FROM public.products AS p
      LEFT JOIN LATERAL (
          SELECT th."TRAFFIC"
          FROM public.traffic_history_records th
          WHERE th."DOMAIN" = p."DOMAIN"
          AND th."DATE" < date_trunc('month', CURRENT_DATE)
          ORDER BY th."DATE" DESC
          LIMIT 1
      ) AS th_last ON true
      WHERE
          p."DR" >= 10
          AND p."LINK_TYPE" = 'DOFOLLOW'
          AND COALESCE(th_last."TRAFFIC", p."TRAFFIC") >= 500
          AND p."RL_RATIO" >= 0.01
          AND p."AVAILABLE" = TRUE
          AND p."COUNTRY" = ANY ($2)
          AND NOT EXISTS (
              SELECT 1
              FROM public.orders AS o
              WHERE o."CUSTOMER_ID" = $1
              AND o."PRODUCT" = p."DOMAIN"
          )
          AND NOT EXISTS (
              SELECT 1
              FROM link_profiles lp
              WHERE lp."DOMAIN" = p."DOMAIN"
              AND lp."PROJECT" = $3
          )
    `;

    const result = await Database.query(query, queryParams);
    let products = result.rows || [];

    // News products: shuffle small random slice, then enrich
    const newsProducts = products.filter((product: any) =>
      product?.NEW_CATEGORIES?.toLowerCase().includes("news")
    );

    const shuffledNewsProducts = newsProducts
      .sort(() => 0.5 - Math.random())
      .slice(0, 5)
      .map((product: any) => enrichProductMini(product, competitors))
      .filter(
        (product: any) => (product?.COMPETITORS_MATCHED?.length ?? 0) > 0
      );

    // Enrich the rest and keep those with competitor matches
    const enrichedProducts = products
      .map((product: any) => enrichProductMini(product, competitors))
      .filter(
        (product: any) => (product?.COMPETITORS_MATCHED?.length ?? 0) > 0
      );

    // Combine enriched sets
    products = [...enrichedProducts, ...shuffledNewsProducts];

    // Map to final shape + compute points (competitor-driven)
    products = products.map((item: any) => {
      const points = calculateProductPoints(
        item,
        competitors.length,
        item?.COMPETITORS_MATCHED
      );
      return {
        DOMAIN: item?.DOMAIN,
        COMPETITORS_MATCHED: item?.COMPETITORS_MATCHED ?? [],
        RL_RATIO: item?.RL_RATIO ?? 0,
        POINTS: points,
      };
    });

    // Sort by points (desc)
    products.sort((a: any, b: any) => b.POINTS - a.POINTS);

    // ✅ Dedupe by normalized domain BEFORE slicing to 5
    const seen = new Set<string>();
    const uniqueTop5: any[] = [];
    for (const p of products) {
      const norm = (p.DOMAIN || "")
        .toLowerCase()
        .replace(/^www\./, "")
        .trim();
      if (!norm || seen.has(norm)) continue;
      seen.add(norm);
      uniqueTop5.push(p);
      if (uniqueTop5.length === 5) break;
    }

    return uniqueTop5; // exactly 5 when available; fewer only if dataset lacks 5 unique matches
  } catch (error) {
    console.error("Error in recommended products:", error);
    return [];
  }
};

// 4 region
export const getRegion = async (target: string) => {
  try {
    const r = await Ahref("/site-explorer/metrics-by-country", {
      target: extractDomain(target),
      date: moment().subtract(1, "days").format("YYYY-MM-DD"),
      limit: 1,
    });
    const tokens = parseInt(
      r?.headers?.["x-api-units-cost-total-actual"] || "0",
      10
    );
    const countryCode = r?.data?.metrics?.[0]?.country ?? null;
    const data = countryCode ? countryCode.toLowerCase() : null;
    return { data, tokens };
  } catch (err) {
    console.error("Ahref error:", err);
    return { data: null, tokens: 0 };
  }
};

// 5 keywords
export const getKeywords = async (domain: string, country: string) => {
  try {
    const r = await Ahref("/site-explorer/organic-keywords", {
      target: extractDomain(domain),
      date: new Date().toISOString().split("T")[0],
      limit: 6,
      country,
      select:
        "keyword,keyword_difficulty,volume,best_position,is_commercial,is_informational,is_transactional",
    });
    const tokens = parseInt(
      r?.headers?.["x-api-units-cost-total-actual"] || "0",
      10
    );
    const kw = r?.data?.keywords || [];
    const data: string[] = [];
    const seen = new Set<string>();
    for (const item of kw) {
      const k = (item.keyword || "").toLowerCase();
      if (!k || seen.has(k)) continue;
      seen.add(k);
      if (data.length < 3) data.push(k);
    }
    return { data, tokens };
  } catch (error) {
    console.error("Error fetching keyword suggestions:", error);
    return { data: [], tokens: 0 };
  }
};

export const getKeywordCompetitors = async (
  keywords: string[],
  country: string,
  target: string
) => {
  try {
    const globalPicked = new Set<string>(); // dedupe across all keywords
    const result: string[] = [];

    await Promise.all(
      keywords.map(async (keyword: string) => {
        const resp = await axios.post(
          "https://google.serper.dev/search",
          { q: keyword, gl: country, num: 30 },
          {
            headers: {
              "X-API-KEY": config.serperApiKey,
              "Content-Type": "application/json",
            },
          }
        );

        const links: string[] =
          resp?.data?.organic?.map((item: any) => extractDomain(item.link)) ??
          [];

        // Filter stoplist + target
        const filtered = links.filter((d) => {
          const dom = extractDomain(d);
          return (
            dom && !AhrefStops.includes(dom) && dom !== extractDomain(target)
          );
        });

        // Pick top 2 unique (global) for this keyword
        let pickedForKeyword = 0;
        for (const d of filtered) {
          const dom = extractDomain(d).toLowerCase();
          if (!globalPicked.has(dom)) {
            globalPicked.add(dom);
            result.push(dom);
            pickedForKeyword += 1;
            if (pickedForKeyword === 2) break;
          }
        }
      })
    );

    return result; // array of unique competitor domains
  } catch (error) {
    console.error("Error fetching competitor domains:", error);
    throw new Error("Failed to fetch competitor domains");
  }
};

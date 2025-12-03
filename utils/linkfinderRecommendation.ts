import Database from "@/utils/db";

type TCompetitor = {
  COMPETITOR: string;
  DOMAINS: string[];
};

type TGetRecommendedProductsProps = {
  customerId: string;
  competitors: TCompetitor[];
  categories: string[];
  tags: string[];
  explicitCategories: string[];
  countries: string[];
  isExplicitSearch: boolean;
  project: string;
};

const calculateProductPoints = (
  product: any,
  totalCompetitors: number,
  matchedCompetitors: string[],
  matchedTags: string[],
  matchedCategories: string[],
  matchedExplicitCategories: string[]
) => {
  let totalPoints = 0;

  // 1. Competitors match points
  // If 3 or more competitors matched, award 40 points.
  // Otherwise, award a proportionate amount based on the number of competitors matched.
  const competitorsPoints =
    matchedCompetitors.length === totalCompetitors
      ? 40
      : (matchedCompetitors.length / totalCompetitors) * 40;
  totalPoints += competitorsPoints;

  // 2. Tags match points
  // If 5 or more tags matched, award 10 points.
  // Otherwise, award a proportionate amount based on the number of tags matched.
  const tagsPoints =
    matchedTags.length >= 5 ? 10 : (matchedTags.length / 5) * 10;
  totalPoints += tagsPoints;

  // 3. Categories match points
  // If 3 or more categories matched, award 5 points.
  // Otherwise, award a proportionate amount based on the number of categories matched.
  const categoriesPoints =
    matchedCategories.length >= 3 ? 5 : (matchedCategories.length / 3) * 5;
  totalPoints += categoriesPoints;

  // 4. Explicit categories match points
  // If 3 or more explicit categories matched, award 20 points.
  // Otherwise, award a proportionate amount based on the number of explicit categories matched.
  const explicitCategoriesPoints =
    matchedExplicitCategories.length >= 3
      ? 20
      : (matchedExplicitCategories.length / 3) * 20;
  totalPoints += explicitCategoriesPoints;

  // 5. RL_RATIO points (calculated on a linear scale)
  // If RL_RATIO is 26.54 or more, award 10 points.
  // If RL_RATIO is less than 0.01, award 0 points.
  // Otherwise, scale the points based on RL_RATIO between 0.01 and 26.54.
  const rlRatioPoints =
    product.RL_RATIO >= 26.54
      ? 10
      : product.RL_RATIO < 0.01
      ? 0
      : ((product.RL_RATIO - 0.01) / (26.54 - 0.01)) * 10;
  totalPoints += rlRatioPoints;

  // 6. TRAFFIC points (calculated on a linear scale)
  // If TRAFFIC is 25000 or more, award 10 points.
  // If TRAFFIC is less than 1000, award 0 points.
  // Otherwise, scale the points based on TRAFFIC between 1000 and 25000.
  const trafficPoints =
    product.TRAFFIC >= 25000
      ? 10
      : product.TRAFFIC < 1000
      ? 0
      : ((product.TRAFFIC - 1000) / (25000 - 1000)) * 10;
  totalPoints += trafficPoints;

  // 7. DR points (calculated as a percentage of 100)
  // If DR is greater than 100, award 5 points.
  // Otherwise, scale the points based on DR between 0 and 100.
  const drPoints = product.DR > 100 ? 5 : (product.DR / 100) * 5;
  totalPoints += drPoints;

  // Return the total calculated points
  return totalPoints;
};

const enrichProduct = (
  product: any,
  categories: string[],
  tags: string[],
  explicitCategories: string[],
  competitors: any[]
) => {
  const matchedCompetitors: Set<string> = new Set();

  const matchedCategories = categories.filter((cat) =>
    product.NEW_CATEGORIES?.toLowerCase().includes(cat.toLowerCase())
  );

  const matchedTags = tags.filter((tag) =>
    product.NEW_TAGS?.toLowerCase().includes(tag.toLowerCase())
  );

  const matchedExplicitCategories = explicitCategories.filter((exp) =>
    product.EXPLICIT_SUBJECTS_TEMP?.toLowerCase().includes(exp.toLowerCase())
  );

  competitors.forEach((comp) => {
    comp.DOMAINS.forEach((domain: string) => {
      const domainLower = domain.toLowerCase();
      if (
        product.EXTRACTED_DOMAIN?.toLowerCase() === domainLower ||
        product.DOMAIN?.toLowerCase() === domainLower
      ) {
        matchedCompetitors.add(comp.COMPETITOR);
      }
    });
  });

  return {
    ...product,
    COMPETITORS_MATCHED: Array.from(matchedCompetitors),
    CATEGORIES_MATCHED: matchedCategories,
    TAGS_MATCHED: matchedTags,
    EXPLICIT_CATEGORIES_MATCHED: matchedExplicitCategories,
    RL_RATIO: product.RL_RATIO ?? 0,
  };
};

const getRecommendedProducts = async ({
  customerId,
  competitors,
  categories,
  tags,
  explicitCategories,
  countries,
  isExplicitSearch,
  project,
}: TGetRecommendedProductsProps) => {
  let queryParams = [customerId, countries, project];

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
            AND th."DATE" < date_trunc('month', CURRENT_DATE)  -- Exclude current month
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

    // Separate news products and shuffle
    const newsProducts = products.filter((product: any) =>
      product?.NEW_CATEGORIES?.toLowerCase().includes("news")
    );

    const shuffledNewsProducts = newsProducts
      .sort(() => 0.5 - Math.random())
      .slice(0, 5)
      .map((product: any) =>
        enrichProduct(
          product,
          categories,
          tags,
          explicitCategories,
          competitors
        )
      )
      .filter((product: any) => {
        if (isExplicitSearch) {
          return product.EXPLICIT_CATEGORIES_MATCHED.length > 0;
        }
        return true;
      });

    // Enrich remaining products
    const enrichedProducts = products
      .map((product: any) =>
        enrichProduct(
          product,
          categories,
          tags,
          explicitCategories,
          competitors
        )
      )
      .filter((product: any) => {
        if (isExplicitSearch) {
          return (
            product?.EXPLICIT_CATEGORIES_MATCHED?.length > 0 ||
            product?.COMPETITORS_MATCHED?.length > 0
          );
        }
        return (
          product.CATEGORIES_MATCHED.length > 0 ||
          product.TAGS_MATCHED.length > 0 ||
          product?.COMPETITORS_MATCHED?.length > 0
        );
      });

    // Final result
    products = [...enrichedProducts, ...shuffledNewsProducts];

    products = products?.map((item: any) => {
      const points = calculateProductPoints(
        item,
        competitors.length,
        item?.COMPETITORS_MATCHED,
        item?.TAGS_MATCHED,
        item?.CATEGORIES_MATCHED,
        item?.EXPLICIT_CATEGORIES_MATCHED
      );

      return {
        DOMAIN: item?.DOMAIN,
        COMPETITORS_MATCHED: item?.COMPETITORS_MATCHED,
        CATEGORIES_MATCHED: item?.CATEGORIES_MATCHED,
        TAGS_MATCHED: item?.TAGS_MATCHED,
        EXPLICIT_CATEGORIES_MATCHED: item?.EXPLICIT_CATEGORIES_MATCHED,
        RL_RATIO: item?.RL_RATIO ?? 0,
        POINTS: points,
      };
    });

    // Sort by points in descending order
    products.sort((a: any, b: any) => b.POINTS - a.POINTS);

    // Limit the products in between 50-120
    const randomLimit = Math.floor(Math.random() * (120 - 50 + 1)) + 50;
    products = products.slice(0, randomLimit);

    return products;
  } catch (error) {
    console.error("Error in recommended products:", error);
    return [];
  }
};

export default getRecommendedProducts;

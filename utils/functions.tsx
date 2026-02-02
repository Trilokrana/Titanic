import { Links } from "@/data/links";
import { ICustomer } from "@/types/customer";
import { IProduct } from "@/types/product";
import moment from "moment";
import momenttz from "moment-timezone";
import {
  IRecommendedProduct,
  TRecommendedProduct,
  TSerpResult,
} from "@/types/search";
import { User } from "@supabase/supabase-js";
import { NextApiRequest } from "next";
import Papa, { ParseResult } from "papaparse";
import Axios from "./axios";
import { Currencies } from "@/data/currencies";
// @ts-ignore
import psl from "psl";
import axios from "axios";
import chardet from "chardet";
import { IInternalUser } from "@/types/internal-accounts";
import { ICartItem } from "@/types/cart";

/**
 * Check if customer has required role permission
 * Hierarchy: Owner > Admin > Manager > Viewer
 *
 * @param customer - Customer object with role information
 * @param requiredRole - Required role: "OWNER" | "ADMIN" | "MANAGER" | "VIEWER"
 * @param project - Optional project to check access for (required for MANAGER/VIEWER)
 * @returns true if customer has required permission, false otherwise
 */
export const hasRolePermission = (
  customer: ICustomer | null | undefined,
  requiredRole: "OWNER" | "ADMIN" | "MANAGER" | "VIEWER",
  project?: string
): boolean => {
  if (!customer) return false;

  // If customer has TEAM_ID, they're a team member
  // Otherwise, they're an owner (regular customer)
  if (!customer.TEAM_ID) {
    // Owner has all permissions
    return true;
  }

  // Get actual role - check MEMBER_ROLE first, then ACTIVE_ORG_ROLE
  const actualRole = customer.MEMBER_ROLE || customer.ACTIVE_ORG_ROLE;

  if (!actualRole) {
    // If no role is set but has TEAM_ID, default to viewer (most restrictive)
    return requiredRole === "VIEWER";
  }

  const roleUpper = actualRole.toUpperCase();

  // Role hierarchy values (higher number = more permissions)
  const roleHierarchy: Record<string, number> = {
    OWNER: 4,
    ADMIN: 3,
    MANAGER: 2,
    VIEWER: 1,
  };

  const requiredLevel = roleHierarchy[requiredRole] || 0;
  const actualLevel = roleHierarchy[roleUpper] || 0;

  // If actual role level is >= required level, permission granted
  if (actualLevel >= requiredLevel) {
    // For MANAGER and VIEWER, also check project access
    if ((requiredRole === "MANAGER" || requiredRole === "VIEWER") && project) {
      const memberProjects = customer.MEMBER_PROJECTS || [];
      // If no projects specified, they have access to all (shouldn't happen for MANAGER/VIEWER)
      // If projects specified, check if the project is in the list
      return memberProjects.length === 0 || memberProjects.includes(project);
    }
    return true;
  }

  return false;
};

export const resetFilter = (
  setState: React.Dispatch<React.SetStateAction<any[]>>
) => {
  setState((curr: any) => [
    ...(curr?.map((i: any) => ({ ...i, checked: false })) || []),
  ]);
};

export const filterize = (array: any[], key: string) => {
  return [...array.map((i: any) => ({ value: i[key], checked: false }))];
};

export const getPagination = (page: number, size: number) => {
  page = page - 1;

  const limit = size ? +size : 3;
  const from = page ? page * limit : 0;
  const to = page ? from + size - 1 : size - 1;

  return { from, to };
};

export const getPageCount = (count: number, pageSize: number) =>
  Math.ceil((count ?? 0) / pageSize) ?? 0;

export const getAmountWithTax = (
  amount: number,
  tax: number,
  currency?: string
) => {
  let result = +(amount + amount * (tax / 100)).toFixed(2);
  if (!!currency) result + currency;
  return result;
};

export const getTaxAmount = (
  amount: number,
  customer: ICustomer,
  currency?: string
) => {
  let tax = customer?.TAXABLE ? 19 : 0;

  let result = +(amount * (tax / 100)).toFixed(2);
  if (!!currency) result + currency;
  return result;
};

export const calculateTaxPercentage = (
  amountTax: number,
  amountTotal: number
): number => {
  if (amountTotal === 0) {
    return 0;
  }
  // Subtract the tax amount to get the pre-tax amount
  const amountPreTax = amountTotal - amountTax;
  // Calculate the tax percentage
  const taxPercentage = (amountTax / amountPreTax) * 100;
  return Math.round(taxPercentage);
};

export const formatCommas = (x: number) => {
  return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export const formatNumber = (
  amount: number,
  lang: string,
  forcedFraction = false,
  maxFraction = true,
  currency?: string | boolean
) => {
  if (amount == null || amount == undefined || Number.isNaN(amount)) return "";

  let fractionConfig = {};

  if (forcedFraction) {
    // @ts-ignore
    fractionConfig = { ...fractionConfig, minimumFractionDigits: 2 };
  }

  if (maxFraction) {
    fractionConfig = {
      ...fractionConfig,
      maximumFractionDigits: 2,
    };
  }

  if (lang === "de") {
    let str = Number(amount)?.toLocaleString("es-ES", fractionConfig);
    let arr = str.split(",");
    arr[0] = arr[0].toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

    if (!!currency) {
      return arr.join(",") + " €";
    } else {
      return arr.join(",");
    }
  }

  let str = (+amount)?.toLocaleString("en-US", fractionConfig);

  if (!!currency) {
    return "€ " + str;
  } else {
    return str;
  }
};

export const getCurrencySymbol = (code: string) => {
  if (!code?.length) return " -";

  code = code?.toUpperCase();

  return Currencies?.find((c) => c.code === code)?.symbol ?? code;
};

export function generateUniqueCode(prefix = "") {
  var characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  var numbers = "0123456789";
  var code = "";

  // Generate the first 3 characters
  for (var i = 0; i < 3; i++) {
    var randomChar = characters.charAt(
      Math.floor(Math.random() * characters.length)
    );
    code += randomChar;
  }

  // Generate the last 3 numbers
  for (var i = 0; i < 3; i++) {
    var randomNumber = numbers.charAt(
      Math.floor(Math.random() * numbers.length)
    );
    code += randomNumber;
  }

  return prefix + code;
}

export const invalidateNextRouterCache = () => {
  if (typeof window === "undefined") {
    return;
  }

  const invalidate = (cache: any) => {
    // deleting the keys without nuking the cache by reassigning the variable to an empty object,
    // in case next holds a reference to it
    Object.keys(cache).forEach((key) => {
      delete cache[key];
    });
  };

  try {
    invalidate((window as any).next.router.sdc);
    invalidate((window as any).next.router.sbc);
  } catch (e) {
    return;
  }
};

export const applyDiscount = (
  amount: number,
  percentage: number,
  condition = true
) => {
  if (!condition) return amount;

  if (percentage === 0) return amount;

  return +(amount - amount * (percentage / 100)).toFixed(2);
};

export const getDiscountPercentage = (sale: number, qty: number) => {
  let d = 0;

  if (qty >= 6) {
    d += 10;
  } else if (qty >= 3) {
    d += 5;
  }

  if (sale > 0) {
    d += sale;
  }

  return d;
};

export const getItemPrice = (amount: number, qty: number) => {
  if (qty >= 6) {
    return applyDiscount(amount, 10);
  } else if (qty >= 3) {
    return applyDiscount(amount, 5);
  }
  return amount;
};

export const truncate = (str: any, n: number) => {
  return str?.length > n ? str.slice(0, n - 1) + "..." : str;
};

export const generateArr = (n: number) => {
  return Array.from({ length: n }, (_, i) => i + 1);
};

export const papaPromise = (file: any) =>
  new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      complete: function (results) {
        resolve(results);
      },
      error: function (error) {
        reject(error);
      },
    });
  });

export const papaPromise2 = (file: File): Promise<ParseResult<any>> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    // Read the file as a binary string to analyze its encoding
    reader.onload = async function (event: ProgressEvent<FileReader>) {
      const binaryStr = event.target?.result as ArrayBuffer;

      // Detect the encoding using chardet
      // @ts-ignore
      const detectedEncoding = chardet.detect(Buffer.from(binaryStr));

      console.log(`Detected encoding: ${detectedEncoding}`);

      const textReader = new FileReader();

      textReader.onload = function (event: ProgressEvent<FileReader>) {
        const csvData = event.target?.result as string;

        Papa.parse(csvData, {
          header: true,
          complete: function (results: ParseResult<any>) {
            resolve(results);
          },
          error: function (error: any) {
            reject(error);
          },
        });
      };

      textReader.onerror = function (event: ProgressEvent<FileReader>) {
        reject(event.target?.error);
      };

      // Read the file again with the detected encoding
      textReader.readAsText(file, detectedEncoding || "UTF-8");
    };

    reader.onerror = function (event: ProgressEvent<FileReader>) {
      reject(event.target?.error);
    };

    // Start by reading the file as binary data
    reader.readAsArrayBuffer(file);
  });
};

// export const papaPromise2 = (file: File): Promise<ParseResult<any>> => {
//   return new Promise((resolve, reject) => {
//     const reader = new FileReader();

//     reader.onload = function (event: ProgressEvent<FileReader>) {
//       const csvData = event.target?.result as string;

//       Papa.parse(csvData, {
//         header: true,
//         complete: function (results: ParseResult<any>) {
//           resolve(results);
//         },
//         error: function (error: any) {
//           reject(error);
//         },
//       });
//     };

//     reader.onerror = function (event: ProgressEvent<FileReader>) {
//       reject(event.target?.error);
//     };

//     reader.readAsText(file, "ISO-8859-1"); // Needed for German character encoding
//   });
// };

export const isCustomerDiscount = (
  customer: ICustomer,
  checkFilter = false
) => {
  if (customer?.ID === "LBC-NYZ979" && checkFilter) {
    return false;
  }

  return customer?.CUSTOMER_DISCOUNT > 0 || customer?.CUSTOMER_DISCOUNT < 0;
};

export const templateName = (tname: string, req: NextApiRequest) => {
  let locale = req.body?.lang ?? req.query?.lang ?? "de";

  if (locale === "de") return tname;

  return `${tname} (${locale})`;
};

export const templateNameByLang = (tname: string, language: string) => {
  let locale = language ?? "de";

  if (locale === "de") return tname;

  return `${tname} (${locale})`;
};

export const getLink = (key: string, lang: string) => {
  // @ts-ignore
  if (!!Links?.[lang]) {
    // @ts-ignore
    return Links?.[lang]?.[key] ?? "";
  }
};

export const getProductName = (order: any) => {
  if (order?.IS_PRESS_RELEASE) {
    return "Press Release";
  }
  if (order?.IS_DISAVOW) {
    return "Disavow";
  }
  // Explicitly handle link package and forum link flags
  if (order?.IS_LINK_PACKAGE) {
    return formatLinkPackageV2Name(
      order.OT_PRODUCT_NAME || "",
      order.BACKLINKS_COUNT || 0
    );
  }

  if (order?.IS_FORENLINK) {
    return `${order?.BACKLINKS_COUNT}x Forenlinks`;
  }

  if (order?.IS_COMMUNITY_MENTIONS) {
    return `${order?.BACKLINKS_COUNT}x Comm. Mentions`;
  }

  if (order?.IS_BRAND_MENTIONS) {
    return formatBrandMentionsPackageName(
      order.OT_PRODUCT_NAME || "",
      order.BACKLINKS_COUNT || 0
    );
  }

  return order?.PRODUCT ?? `-`;
};

const formatLinkPackageV2Name = (productName: string, itemsCount: number) => {
  // Parse product name pattern like "START_REGULAR_DR_25"
  const parts = productName.split("_");

  if (parts.length < 3) {
    return `${capitalizeFirstLetter(
      productName.toLowerCase()
    )} (${itemsCount}x Backlinks)`;
  }

  const packageType = parts[0]; // START, GROW, ENTERPRISE
  const linkType = parts[1]; // REGULAR, EXPLICIT.
  const drValue = parts[parts.length - 1]; // 25, 40.

  // Map package types to their display names
  const packageMapping: { [key: string]: { name: string } } = {
    START: { name: "Start" },
    GROW: { name: "Grow" },
    SCALE: { name: "Scale" },
    ENTERPRISE: { name: "Enterprise" },
  };

  const packageInfo = packageMapping[packageType.toUpperCase()];
  const displayName = packageInfo
    ? packageInfo.name
    : capitalizeFirstLetter(packageType.toLowerCase());
  const displayCount = itemsCount;

  // Format link type (REGULAR -> Reg, EXPLICIT -> Exp, etc.)
  const shortLinkType = linkType.substring(0, 3);
  const formattedLinkType = capitalizeFirstLetter(shortLinkType.toLowerCase());

  return ` ${displayCount}x ${displayName} (${formattedLinkType}/${drValue})`;
};

const formatBrandMentionsPackageName = (
  productName: string,
  itemsCount: number
) => {
  // Parse product name pattern like "START_REGULAR_DR_25"
  const parts = productName.split("_");

  const packageType = parts[0]; // START, GROW, ENTERPRISE
  const linkType = parts[1]; // REGULAR, EXPLICIT.
  const drValue = parts[3]; // 25, 40.

  // Map package types to their display names
  const packageMapping: { [key: string]: { name: string } } = {
    START: { name: "Start" },
    GROW: { name: "Grow" },
    SCALE: { name: "Scale" },
    ENTERPRISE: { name: "Enterprise" },
  };

  const packageInfo = packageMapping[packageType?.toUpperCase()];
  const displayName = packageInfo
    ? packageInfo.name
    : capitalizeFirstLetter(packageType?.toLowerCase());
  const displayCount = itemsCount;

  // Format link type (REGULAR -> Reg, EXPLICIT -> Exp, etc.)
  const shortLinkType = linkType?.substring(0, 3);
  const formattedLinkType = capitalizeFirstLetter(shortLinkType?.toLowerCase());

  return ` ${displayCount}x ${displayName} (${formattedLinkType}/${drValue}) Br. Mentions`;
};

export const getCartProductName = (cartItem: ICartItem) => {
  switch (cartItem.OT_PRODUCT_TYPE) {
    case "LINK_PACKAGE":
      return formatLinkPackageV2Name(
        cartItem.OT_PRODUCT_NAME || "",
        cartItem.OT_PRODUCT_ITEMS_COUNT || 0
      );
      break;

    case "FORUMLINKS":
      return `${capitalizeFirstLetter(
        cartItem.OT_PRODUCT_NAME?.toLowerCase()
      )} (${cartItem.OT_PRODUCT_ITEMS_COUNT}x Forumlinks)`;
      break;

    case "COMMUNITY_MENTIONS":
      return `${capitalizeFirstLetter(
        cartItem.OT_PRODUCT_NAME?.toLowerCase()
      )} (${cartItem.OT_PRODUCT_ITEMS_COUNT}x Comm. Mentions)`;
      break;

    case "BRAND_MENTIONS":
      return formatBrandMentionsPackageName(
        cartItem.OT_PRODUCT_NAME || "",
        cartItem.OT_PRODUCT_ITEMS_COUNT || 0
      );
      break;

    default:
      return cartItem?.PRODUCT ?? cartItem.OT_PRODUCT_NAME ?? "-";
      break;
  }
};

export const getProductLink = (cartItem: ICartItem) => {
  switch (cartItem.OT_PRODUCT_TYPE) {
    case "LINK_PACKAGE":
      return "/link-packages";
      break;

    case "FORUMLINKS":
      return "/forumlinks";
      break;

    case "DISAVOW":
      return "/disavow";
      break;

    case "PRESS_RELEASE":
      return "/press-release";
      break;

    case "COMMUNITY_MENTIONS":
      return "/community-mentions";
      break;

    case "BRAND_MENTIONS":
      return "/brand-mentions";
      break;

    default:
      return `/backlinks/${encodeURIComponent(cartItem.PRODUCT)}`;
      break;
  }
};

export const matchNumbersSoftly = (n1: number, n2: number) => {
  return +(n1 * 100).toFixed(2) === +(n2 * 100).toFixed(2);
};

export const showDiscountedPrice = (product: IProduct, customer: ICustomer) => {
  if (product.SALE > 0) return true;

  if (customer?.ID === "LBC-NYZ979") return false;

  if (customer.CUSTOMER_DISCOUNT > 0) return true;

  return false;
};

export const toGoogleSearchURL = (query: string): string => {
  const baseUrl = "https://www.google.com/search?q=";
  const encodedQuery = encodeURIComponent(query);
  return baseUrl + encodedQuery;
};

export const formatDurationBetweenDates = (date1: string, date2: string) => {
  if (!!!date1 || !!!date2) return " - ";

  // Parse the dates using moment
  const start = moment(date1);
  const end = moment(date2);

  // Calculate the difference in minutes
  const diffInMinutes = end.diff(start, "minutes");

  // Convert the difference to a duration
  const duration = moment.duration(diffInMinutes, "minutes");

  // Format the duration
  let formattedDuration;
  if (duration.hours() === 0) {
    formattedDuration = `${duration.minutes()}m`;
  } else {
    formattedDuration = `${duration.hours()}h ${duration
      .minutes()
      .toString()
      .padStart(2, "0")}m`;
  }

  return formattedDuration;
};

export const formatMinutesDuration = (minutes = 0) => {
  const duration = moment.duration(minutes, "minutes");

  // Format the duration
  let formattedDuration;
  if (duration.hours() === 0) {
    formattedDuration = `${duration.minutes()}m`;
  } else {
    formattedDuration = `${duration.hours()}h ${duration
      .minutes()
      .toString()
      .padStart(2, "0")}m`;
  }

  return formattedDuration;
};

export const extractData = (
  customer: ICustomer,
  internalUser: IInternalUser,
  user?: User
) => {
  let isInternalAccount = !!internalUser?.ID;

  let isInternalAccountClientMode =
    isInternalAccount &&
    !!internalUser.LINKED_CLIENT_ACCOUNT &&
    internalUser.ACTIVE_MODE == "CLIENT";

  let isRegistered = ["REGISTERED", "CUSTOMER"].includes(customer?.STATUS);
  let isTeamMember = user?.user_metadata?.isTeamMember == true;

  return {
    isInternalAccount,
    isInternalAccountClientMode,
    isDeactivated: customer?.STATUS === "DEACTIVATED",
    passwordAdded: isTeamMember
      ? customer?.MEMBER_ID?.includes("LBTM-")
      : customer?.ID?.startsWith("LBC"),
    personalInformationAdded: customer?.FNAME?.length > 0,
    industryAdded: customer?.COMPANY_TYPE?.length > 0,
    customerIsPublisher: customer?.COMPANY_TYPE?.includes(
      "PUBLISHER/MEDIA_COMPANY"
    ),
    budgetAdded: customer?.NEW_BUDGET?.length > 0,
    interestsAdded: customer?.INTERESTS?.length > 0,
    sourceAdded: customer?.SOURCES?.length > 0,
    experienceAdded:
      customer?.SEO_KNOWLEDGE?.length > 0 &&
      customer?.SEO_TOOLS_USED?.length > 0,
    customerRegistered: isRegistered,
  };
};

export const pslParseDomain = (domain: string) => {
  let parsed = psl.parse(domain);

  // @ts-ignore
  if (parsed?.domain) {
    // @ts-ignore
    return parsed.domain;
  }

  return null;
};

export const pslParseTld = (domain: string) => {
  let parsed = psl.parse(domain);

  // @ts-ignore
  if (parsed?.tld) {
    // @ts-ignore
    return parsed.tld;
  }

  return null;
};

export const extractDomain = (hostname: string): string => {
  if (!hostname) return hostname;

  if (!hostname.includes("://")) {
    hostname = `http://${hostname}`;
  }

  try {
    hostname = new URL(hostname).hostname;
  } catch (error) {
    console.log(error);
  }

  const parsedDomain = pslParseDomain(hostname);
  if (parsedDomain) {
    return parsedDomain as string;
  }

  const parts = hostname.split(".").reverse();

  if (parts.length > 1) {
    let domain = `${parts[1]}.${parts[0]}`;

    // Handle country-code TLDs (ccTLDs) like '.co.uk'
    if (parts.length > 2 && parts[2].length === 2) {
      domain = `${parts[2]}.${domain}`;
    }

    return domain;
  }

  return hostname;
};

export const extractDomainExtension = (urlOrDomain: string): string | null => {
  if (!urlOrDomain) return null;

  try {
    let hostname: string;
    if (
      urlOrDomain.startsWith("http://") ||
      urlOrDomain.startsWith("https://")
    ) {
      hostname = new URL(urlOrDomain).hostname;
    } else {
      hostname = urlOrDomain.startsWith("www.")
        ? urlOrDomain.substring(4)
        : urlOrDomain;
    }

    if (!!pslParseTld(hostname)) {
      return pslParseTld(hostname);
    }

    const parts = hostname.split(".").reverse();
    if (parts.length >= 2) {
      // Assume the last two parts are the domain extension if the last part is 2 or 3 letters
      if (parts[0].length <= 3) {
        return parts.length > 2 ? `${parts[1]}.${parts[0]}` : `${parts[0]}`;
      }
      return `${parts[1]}.${parts[0]}`;
    }
    return null;
  } catch (error) {
    console.error("Error parsing URL or Domain:", error);
    return null;
  }
};

export const cleanDomain = (domain: string): string => {
  // Remove any http:// or https:// and "www."
  let clean = domain.replace(/^(?:https?:\/\/)?(?:www\.)?/, "");

  // Remove any trailing slashes at the end of the domain itself (not in paths)
  clean = clean.replace(/\/+$/, "");

  // Correct trailing periods after the domain (but before any paths)
  clean = clean.replace(/(\.[^\/]*)\.+$/, "$1");

  // Remove any trailing slashes that follow directly after the domain
  clean = clean.replace(/(^[^\/]*?)\/+/, "$1/");

  return clean?.trim()?.toLowerCase();
};

export const containsAny = (
  inputString: string,
  searchArray: string[]
): boolean => {
  // Normalize the input string to lower case for case-insensitive comparison
  const normalizedString = inputString.toLowerCase();

  // Check if any of the items in the array is found in the input string
  return searchArray.some((item) =>
    normalizedString.includes(item.toLowerCase())
  );
};

export const contains = (
  inputString: string,
  searchString: string
): boolean => {
  // Normalize the input string to lower case for case-insensitive comparison
  const normalizedString = inputString?.toLowerCase();

  // Check if any of the items in the array is found in the input string
  return normalizedString.includes(searchString?.toLowerCase());
};

export const beginsWith = (
  inputString: string,
  searchString: string
): boolean => {
  // Normalize the input string to lower case for case-insensitive comparison
  const normalizedString = inputString.toLowerCase();

  // Check if any of the items in the array is found in the input string
  return normalizedString.startsWith(searchString.toLowerCase());
};

export const isFavorite = (product: string, customer: ICustomer) => {
  return (
    customer?.PROJECT_FAVORITES?.filter((i) => i.PRODUCTS.includes(product))
      .length > 0 || customer?.FAVORITES?.includes(product)
  );
};

export const isProjectFavorite = (
  project: string,
  product: string,
  customer: ICustomer
) => {
  if (product == "deavita.com") {
    console.log(project, product, customer.PROJECT_FAVORITES);
  }
  const foundProject = customer?.PROJECT_FAVORITES.find(
    (p) => p.PROJECT === project
  );
  return foundProject ? foundProject.PRODUCTS.includes(product) : false;
};

export const addToProjectFav = async (
  project: string,
  product: string,
  customer: ICustomer,
  callback: (res: any) => void
) => {
  let isFavorite =
    customer?.PROJECT_FAVORITES?.find(
      (i) => i.PROJECT === project
    )?.PRODUCTS?.includes(product) ?? false;

  let dataToSend = {
    project,
    product,
  };

  let res;

  if (isFavorite) {
    res = await Axios.post("/api/v2/projects/unfavorite", dataToSend);
  } else {
    res = await Axios.post("/api/v2/projects/favorite", dataToSend);
  }

  callback(res);
};

export const generateBreadcrumbs = (inputUrl: string) => {
  // Ensure the URL starts with a protocol to be correctly parsed
  const url =
    inputUrl?.startsWith("http://") || inputUrl?.startsWith("https://")
      ? inputUrl
      : `http://${inputUrl}`;
  const urlObject = new URL(url);
  const pathSegments = urlObject.pathname.split("/").filter(Boolean);

  let breadcrumbs = [{ title: urlObject.host?.replace("www.", "") }];

  let fullPath = "";
  for (const segment of pathSegments) {
    fullPath += `/${segment}`;
    // Decode URI component to handle special characters like German umlauts
    const decodedSegment = decodeURIComponent(segment);
    // Convert dash-separated words to Title Case for display
    const segmentTitle = decodedSegment
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
    breadcrumbs.push({ title: segmentTitle });
  }

  return breadcrumbs;
};

export const capitalizeFirstLetter = (string: string) => {
  return string.charAt(0).toUpperCase() + string.slice(1);
};

export const getTargetRank = (
  RANK: number,
  DR: number,
  SERP: TSerpResult[]
) => {
  let targetRank = RANK;

  for (let i = 0; i < SERP.length; i++) {
    const result = SERP[i];
    if (result.DR < DR) {
      targetRank = i + 1;
      break;
    }
  }

  if (targetRank > RANK) {
    targetRank = RANK;
  }

  return targetRank;
};

export const downloadRecommendedProductsCSV = (
  products: IRecommendedProduct[],
  filename: string
): void => {
  const columns = [
    "DOMAIN",
    "DR",
    "DA",
    "TRAFFIC",
    "RL_RATIO",
    "PRICE",
    "COMPETITORS_MATCHED as COMPETITORS",
    "POINTS as SCORE",
    "LANGUAGE",
    "NEW_CATEGORIES as CATEGORIES",
    "NEW_TAGS as TAGS",
  ];
  const header =
    "DOMAIN,DR,DA,TRAFFIC,RL_RATIO,PRICE,COMPETITORS,SCORE,LANGUAGE,CATEGORIES,TAGS";
  const rows = products.map((product) =>
    [
      product.DOMAIN,
      product.DR,
      product.DA,
      product.TRAFFIC,
      product.RL_RATIO,
      product.PRICE,
      `"${product.COMPETITORS_MATCHED.join("|")}"`, // Competitors joined by '|'
      product.POINTS,
      product.LANGUAGE,
      product.NEW_CATEGORIES,
      product.NEW_TAGS,
    ].join(",")
  );
  rows.unshift(header);
  const csvContent = rows.join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const downloadRecommendedProductsCSVNew = (
  products: TRecommendedProduct[],
  filename: string
): void => {
  const header =
    "DOMAIN,DR,DA,TRAFFIC,RL_RATIO,PRICE,COMPETITORS,SCORE,LANGUAGE,CATEGORIES,EXPLICIT CATEGORIES,TAGS";

  const formatCSVValue = (value: any): string => {
    if (value === null || typeof value === "undefined") {
      return "";
    }
    let stringValue = String(value);
    if (
      stringValue.includes(",") ||
      stringValue.includes('"') ||
      stringValue.includes("\n") ||
      stringValue.startsWith(" ") ||
      stringValue.endsWith(" ")
    ) {
      stringValue = stringValue.replace(/"/g, '""');
      return `"${stringValue}"`;
    }
    return stringValue;
  };

  const rows = products.map((product) => {
    const competitorsString = product.COMPETITORS_MATCHED.join(" | ");

    return [
      formatCSVValue(product.DOMAIN),
      formatCSVValue(product.DR),
      formatCSVValue(product.DA),
      formatCSVValue(product.TRAFFIC),
      formatCSVValue(product.RL_RATIO),
      formatCSVValue(product.PRICE),
      formatCSVValue(competitorsString),
      formatCSVValue(product.POINTS),
      formatCSVValue(product.LANGUAGE),
      formatCSVValue(product.NEW_CATEGORIES),
      formatCSVValue(product.EXPLICIT_SUBJECTS_TEMP),
      formatCSVValue(product.NEW_TAGS),
    ].join(",");
  });

  rows.unshift(header);
  const csvContent = rows.join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const chunkArray = (array: any[], size: number): any[][] =>
  Array.from({ length: Math.ceil(array.length / size) }, (v, i) =>
    array.slice(i * size, i * size + size)
  );

export const toBoolean = (str: any) => {
  return str?.toLowerCase() == "true";
};

export const getPriceDifference = (
  price1: number,
  price2: number,
  lang: string,
  withBrackets = false
) => {
  let symbol = "+";
  let difference = 0;

  let price1_rounded = +price1.toFixed(2);
  let price2_rounded = +price2.toFixed(2);

  if (price1_rounded < price2_rounded) {
    symbol = "+";
    difference = price2_rounded - price1_rounded;
  } else if (price1_rounded > price2_rounded) {
    symbol = "-";
    difference = price1_rounded - price2_rounded;
  }

  if (difference > 0.49) {
    if (withBrackets) {
      return `( ${symbol} ${formatNumber(difference, lang, true)} € )`;
    } else {
      return `${symbol} ${formatNumber(difference, lang, true)} €`;
    }
  } else {
    return "";
  }
};

export const extractHash = (pathname: string) => {
  let paramsStr = pathname?.split("#")?.[1]?.split("&");
  let params: any = {};
  for (let index = 0; index < paramsStr?.length; index++) {
    if (paramsStr[index]?.includes("=")) {
      const [k, v] = paramsStr[index].split("=");
      params[k] = v.split("+").join(" ");
    }
  }

  return params;
};

export const isTimestampExpired = (timestamp: number): boolean => {
  // Current date and time in milliseconds
  const now = Date.now();

  // Convert the Unix timestamp to milliseconds
  const timestampInMilliseconds = timestamp * 1000;

  // Check if the timestamp is in the past
  return timestampInMilliseconds < now;
};

export const extractAcronymsFromURL = (url: string) =>
  extractDomain(url)
    ?.split(".")?.[0]
    ?.split("-")
    ?.map((i) => i[0]?.toUpperCase())
    ?.slice(0, 3)
    ?.join("");

export const howLongAgo = (pastDate: Date): string => {
  const now = moment();
  const past = moment(pastDate);
  const diffInSeconds = now.diff(past, "seconds");
  const diffInMinutes = now.diff(past, "minutes");
  const diffInHours = now.diff(past, "hours");
  const diffInDays = now.diff(past, "days");
  const diffInWeeks = now.diff(past, "weeks");
  const diffInMonths = now.diff(past, "months");
  const diffInYears = now.diff(past, "years");

  if (diffInSeconds < 60) {
    return `${diffInSeconds}s`;
  } else if (diffInMinutes < 60) {
    return `${diffInMinutes}m`;
  } else if (diffInHours < 24) {
    return `${diffInHours}h`;
  } else if (diffInDays < 7) {
    return `${diffInDays}d`;
  } else if (diffInWeeks < 4) {
    // Assuming 4 weeks in a month for simplicity
    return `${diffInWeeks}W`;
  } else if (diffInMonths < 12) {
    return `${diffInMonths}M`;
  } else {
    return `${diffInYears}Y`;
  }
};

export const getOrdinal = (n: number, lang: string = "en") => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  if (lang === "en") {
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  } else {
    return n + ".";
  }
};

export const addCurrency = (input: number | string, lang: string) => {
  if (lang === "en") {
    return "€ " + input;
  } else {
    return input + " €";
  }
};

export function formatNumericValues(_obj: any): any {
  let obj = JSON.parse(JSON.stringify(_obj));

  // Helper function to format numeric values
  const formatValue = (value: any): any => {
    if (typeof value === "number") {
      return value.toFixed(2);
    }
    return value;
  };

  // Loop through object properties
  for (let key in obj) {
    if (obj.hasOwnProperty(key)) {
      if (key === "items" && Array.isArray(obj[key])) {
        // If the key is 'items' and it's an array, loop through each item
        obj[key] = obj[key].map((item: any) => formatNumericValues(item));
      } else {
        // Apply the formatValue function to numeric values
        obj[key] = formatValue(obj[key]);
      }
    }
  }

  return obj;
}

export function fixNumericValues(_obj: any): any {
  let obj = JSON.parse(JSON.stringify(_obj));

  // Helper function to format numeric values
  const formatValue = (value: any): any => {
    if (typeof value === "number") {
      return +value.toFixed(2);
    }
    return value;
  };

  // Loop through object properties
  for (let key in obj) {
    if (obj.hasOwnProperty(key)) {
      obj[key] = formatValue(obj[key]);
    }
  }

  return obj;
}

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  delay: number
) => {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => func(...args), delay);
  };
};

export const createAndOpenLink = (value: string) => {
  let link = value;

  if (link?.includes("@")) {
    link = "mailto:" + link;
  }

  if (!link?.includes(".")) {
    link = " tel:" + link;
  }

  let a = document.createElement("a");
  a.setAttribute("href", link);
  a.setAttribute("target", "_blank");
  a.click();
};

export async function getExchangeRate(
  currencyCode: string
): Promise<number | null> {
  const urls = [
    `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${currencyCode.toLowerCase()}.min.json`,
    `https://latest.currency-api.pages.dev/v1/currencies/${currencyCode.toLowerCase()}.min.json`,
    `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${currencyCode.toLowerCase()}.json`,
    `https://latest.currency-api.pages.dev/v1/currencies/${currencyCode.toLowerCase()}.json`,
  ];

  if (currencyCode.toLowerCase() === "eur") {
    return 1;
  }

  for (const url of urls) {
    try {
      const response = await axios.get(url);
      if (response.status === 200) {
        const data = response.data;
        const rate = data?.[currencyCode.toLowerCase()]?.["eur"];
        if (rate) {
          return rate;
        }
      }
    } catch (error) {
      console.error(`Request failed for URL: ${url}`, error);
      continue; // Try the next URL in the list
    }
  }
  console.error("All requests failed.");
  return null;
}

export const removeDomainProtocol = (hostname: string): string => {
  if (!hostname) return hostname;

  // Ensure the hostname has a protocol for URL parsing
  if (!hostname.includes("://")) {
    hostname = `http://${hostname}`;
  }

  // Use pslParseDomain if available and valid
  const parsedDomain = pslParseDomain(hostname);
  if (parsedDomain) {
    return parsedDomain;
  }

  if (hostname.startsWith("http://")) {
    hostname = hostname.substring(7);
  }

  if (hostname.startsWith("https://")) {
    hostname = hostname.substring(8);
  }

  if (hostname.startsWith("www.")) {
    hostname = hostname.substring(4);
  }

  return hostname;
};

export const calculateTrend = (
  prices: number[]
): { TREND: "UPWARD" | "DOWNWARD" | "SIDEWAYS" | null } => {
  if (prices?.filter((p) => +p > 0)?.length < 2) {
    return { TREND: null };
  }

  const firstPrice = prices[0];
  const lastPrice = prices[prices.length - 1];

  // Calculate the percentage change from first to last price
  const percentChange = Math.round(
    ((lastPrice - firstPrice) / firstPrice) * 100
  );

  let trend: "UPWARD" | "DOWNWARD" | "SIDEWAYS" | null;

  if (percentChange >= 10) {
    trend = "UPWARD";
  } else if (percentChange >= -24 && percentChange <= 9) {
    trend = "SIDEWAYS";
  } else if (percentChange <= -25) {
    trend = "DOWNWARD";
  } else {
    return { TREND: null };
  }

  return { TREND: trend };
};

export const getCurrentSubscriptionPeriod = (
  subscriptionCreatedAt: string
): { START: string; END: string } => {
  // Parse input date with timezone included
  const inputDate = momenttz(subscriptionCreatedAt);
  if (!inputDate.isValid()) throw new Error("Invalid timestamp provided");

  // Get current date and time in the same timezone as inputDate
  const currentDateTime = momenttz().tz(inputDate.tz() || "UTC"); // Default to UTC if not recognized

  // Step 3: Create START date by replacing the month and year
  let startDate = inputDate
    .clone()
    .month(currentDateTime.month())
    .year(currentDateTime.year());

  // Step 4: Adjust date if needed
  const inputDateValue = inputDate.date(); // (A)
  const currentMonthMaxDate = currentDateTime.daysInMonth(); // (B)
  startDate.date(Math.min(inputDateValue, currentMonthMaxDate));

  // Step 5 & 6: Check if START is before or after current date
  if (startDate.isAfter(currentDateTime)) {
    // Replace with the previous month and adjust year if needed
    startDate.subtract(1, "month");
    if (startDate.month() === 11 && currentDateTime.month() === 0) {
      startDate.year(currentDateTime.year() - 1);
    }

    // Adjust date again for the new month
    const newMonthMaxDate = startDate.daysInMonth(); // (B)
    startDate.date(Math.min(inputDateValue, newMonthMaxDate));
  }

  // Step 8: Create END date by adding one month and adjusting the date if needed
  const endDate = startDate.clone().add(1, "month");
  const endMonthMaxDate = endDate.daysInMonth(); // (B)
  endDate.date(Math.min(inputDateValue, endMonthMaxDate));

  // Step 9: Keep the time and timezone constant
  startDate
    .hour(inputDate.hour())
    .minute(inputDate.minute())
    .second(inputDate.second());
  endDate
    .hour(inputDate.hour())
    .minute(inputDate.minute())
    .second(inputDate.second());

  return {
    START: startDate.clone().utc().format("YYYY-MM-DDTHH:mm:ss.SSSZ"),
    END: endDate.clone().utc().format("YYYY-MM-DDTHH:mm:ss.SSSZ"),
  };
};

export function generatePassword(length = 12) {
  const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lowercase = "abcdefghijklmnopqrstuvwxyz";
  const numbers = "0123456789";
  const specialCharacters = "-'/`~!#*$@_%+=.,^&(){}[]|;:”<>?\\";
  const allCharacters = uppercase + lowercase + numbers + specialCharacters;

  let password = "";

  // Ensure at least one character from each category
  password += uppercase[Math.floor(Math.random() * uppercase.length)];
  password += lowercase[Math.floor(Math.random() * lowercase.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password +=
    specialCharacters[Math.floor(Math.random() * specialCharacters.length)];

  // Fill the rest of the password length with random characters from all categories
  for (let i = 4; i < length; i++) {
    password += allCharacters[Math.floor(Math.random() * allCharacters.length)];
  }

  // Shuffle the password to ensure randomness
  return password
    .split("")
    .sort(() => Math.random() - 0.5)
    .join("");
}

export const toQueryString = (params: Record<string, any>): string => {
  if (!Object.keys(params).length) return "";

  const queryString = Object.entries(params)
    .map(
      ([key, value]) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(value)}`
    )
    .join("&");

  // Encode the entire query string to embed in another URL
  return encodeURIComponent(`?${queryString}`);
};

export async function downloadFile(
  url: string,
  filename: string,
  callback?: () => void
) {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);

    const anchor = document.createElement("a");
    anchor.href = blobUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    // Cleanup
    URL.revokeObjectURL(blobUrl);

    if (callback) {
      callback();
    }
  } catch (error) {
    console.error("Download failed:", error);
  }
}

export const a2a_compare = (a: string[], b: string[]): boolean =>
  b.some((item) => a.includes(item));

export const extractKeys = (obj: Record<string, any>, keys: string[]) =>
  Object.fromEntries(
    keys.map((k) => [k, obj[k]]).filter(([_, v]) => v !== undefined)
  );

export const normalizeLabel = (text: string) =>
  text
    ?.replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

export const getPermissionTree = (permissions: string[] = []) => {
  const grouped: Record<string, Record<string, string[]>> = {};

  permissions.forEach((key) => {
    const parts = key.split("-");
    const [module, submodule, action] = parts;
    if (!grouped[module]) grouped[module] = {};
    const sub = submodule || "__root__";
    if (!grouped[module][sub]) grouped[module][sub] = [];
    if (action) grouped[module][sub].push(action);
  });

  return Object.keys(grouped).map((module) => ({
    title: normalizeLabel(module),
    key: module,
    children: Object.keys(grouped[module]).map((sub) => ({
      title: sub !== "__root__" ? normalizeLabel(sub) : "General",
      key: `${module}-${sub}`,
      children: grouped[module][sub].map((a) => ({
        title: normalizeLabel(a),
        key: `${module}-${sub}-${a}`,
      })),
    })),
  }));
};

export const savePageVisitsLocalStorage = async (page: string) => {
  let visits = localStorage.getItem("page_visits");
  let visitsObj = visits ? JSON.parse(visits) : {};

  // Get today's date in YYYY-MM-DD format
  const today = moment().format("YYYY-MM-DD");

  // Initialize page entry if it doesn't exist
  if (!visitsObj[page]) {
    visitsObj[page] = {};
  }

  // Increment today's count
  visitsObj[page][today] = (visitsObj[page][today] || 0) + 1;

  // Clean up data older than 7 days
  const sevenDaysAgo = moment().subtract(7, "days").format("YYYY-MM-DD");

  Object.keys(visitsObj).forEach((pageName) => {
    if (typeof visitsObj[pageName] === "object") {
      Object.keys(visitsObj[pageName]).forEach((date) => {
        if (date < sevenDaysAgo) {
          delete visitsObj[pageName][date];
        }
      });

      // Remove page entry if no dates remain
      if (Object.keys(visitsObj[pageName]).length === 0) {
        delete visitsObj[pageName];
      }
    }
  });

  localStorage.setItem("page_visits", JSON.stringify(visitsObj));
};

export const getHighestVisitedPageLocalStorage = () => {
  const visits = localStorage.getItem("page_visits");

  // If no page_visits key exists in localStorage, return "BACKLINKS"
  if (!visits) {
    return "BACKLINKS";
  }

  const visitsObj = JSON.parse(visits);

  const sevenDaysAgo = moment().subtract(7, "days").format("YYYY-MM-DD");

  let highestPage: string | null = null;
  let highestCount = 0;

  Object.keys(visitsObj).forEach((pageName) => {
    const pageData = visitsObj[pageName];

    if (typeof pageData === "object" && pageData !== null) {
      const total = Object.entries(pageData).reduce((sum, [date, count]) => {
        if (date >= sevenDaysAgo) {
          return sum + (Number(count) || 0);
        }
        return sum;
      }, 0);

      if (total > highestCount) {
        highestCount = total;
        highestPage = pageName;
      }
    } else if (typeof pageData === "number") {
      if (pageData > highestCount) {
        highestCount = pageData;
        highestPage = pageName;
      }
    }
  });

  return highestPage;
};

"use client";

import {
  AdultIcon,
  BtcIcon,
  CartIcon,
  CbdIcon,
  CopyIcon2,
  DiceIcon,
  ExclamationIcon,
  ExportIcon,
  FilterIcon,
  HeadphoneIcon,
  HeartAddIcon,
  HeartAddedIcon,
  LinkIcon,
  SaveIcon,
  SearchIcon,
  SelectIcon,
  SettingsIcon,
  SortIcon,
  TobaccoIcon,
  XCircledIcon,
} from "@/components/Icons";
import ProductExpandedRow from "@/components/Others/ProductExpandedRow";
import { useShared } from "@/context/SharedContext";
import Categories, { ExplicitCategories } from "@/data/categories";
import { Countries, CountriesFilters } from "@/data/countries";
import { LanguagesFilter } from "@/data/languages";
import Tlds from "@/data/tlds";
import { IStateRange } from "@/types/filter";
import { IProductTablePreset } from "@/types/presets";
import { IProduct } from "@/types/product";
import Axios from "@/utils/axios";
import { debounce, extractDomain, formatNumber } from "@/utils/functions";
import { CloseOutlined } from "@ant-design/icons";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ChevronDownIcon,
  HeartIcon as HeartFilledIcon,
} from "@heroicons/react/20/solid";
import {
  Badge,
  Button,
  Collapse,
  Empty,
  Input,
  InputNumber,
  Popover,
  Tag,
  Tooltip,
} from "antd";
import { SorterResult, TablePaginationConfig } from "antd/es/table/interface";
import { cn } from "@/utils/cn";
import copy from "copy-to-clipboard";
import moment from "moment";
import { useLocale, useTranslations } from "next-intl";
import { Inter } from "next/font/google";
import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import EditColumnsModal from "../Modals/Portfolio/EditColumnsModal";
import PresetModal from "../Modals/Portfolio/PresetModal";
import FavoriteDropdown from "../Orders/FavoriteDropdown";
import Badges from "../Others/Badges";
import OnClickLoading from "../Others/OnClickLoading";
import Show from "../Others/Show";
import { IEditColumn } from "../Others/SortableCheckboxGroup";
import TrendIcon from "../Others/TrendIcon";
import { Trends } from "@/data/trends";
// @ts-ignore
import ReCAPTCHA from "react-google-recaptcha";
import config from "@/utils/config";
import {
  CaptchaModal,
  CustomButton,
  CustomCollapse,
  CustomSelect,
  CustomTable,
  JointInput,
  SearchInput,
} from "@/styles/ProductTableStyles";
import {
  ArrowUturnLeftIcon,
  CheckBadgeIcon,
  HeartIcon,
} from "@heroicons/react/24/outline";
import Switch from "../Customized/Switch";
import NeedHelpPopoverContent from "../Others/NeedHelpPopoverContent";
import { LinkTypes } from "@/data/link-types";
import { usePathname } from "@/i18n/routing";
import { App } from "antd";

const inter = Inter({ subsets: ["latin"] });

const StatFiltersConfigs = [
  {
    key: "DR",
    label: "Domain Rating",
    min: 0,
    max: 100,
    step: 5,
  },
  {
    key: "DA",
    label: "Domain Authority",
    min: 0,
    max: 100,
    step: 5,
  },
  {
    key: "SI",
    label: "Visibility index",
    min: 0,
    max: 1000,
    step: 1,
  },
  {
    key: "RD",
    label: "Referring Domains",
    min: 0,
    max: 1000000,
    step: 100,
  },
  {
    key: "TRAFFIC",
    label: "Traffic",
    min: 0,
    max: 300000000,
    step: 1000,
  },
  {
    key: "LD",
    label: "Linked Domains",
    min: 0,
    max: 7000000,
    step: 1000,
  },
  {
    key: "SS",
    label: "Spam Score",
    min: 0,
    max: 100,
    step: 5,
  },
  {
    key: "RL_RATIO",
    label: "R/L Ratio",
    min: 0,
    max: 100000,
    step: 0.001,
  },
];

const getInitialStatFilters = () => [
  { key: "DR", min: null, max: null, displayMinVal: null, displayMaxVal: null },
  { key: "DA", min: null, max: null, displayMinVal: null, displayMaxVal: null },
  { key: "SI", min: null, max: null, displayMinVal: null, displayMaxVal: null },
  { key: "RD", min: null, max: null, displayMinVal: null, displayMaxVal: null },
  {
    key: "TRAFFIC",
    min: null,
    max: null,
    displayMinVal: null,
    displayMaxVal: null,
  },
  { key: "LD", min: null, max: null, displayMinVal: null, displayMaxVal: null },
  { key: "SS", min: null, max: null, displayMinVal: null, displayMaxVal: null },
  {
    key: "RL_RATIO",
    min: null,
    max: null,
    displayMinVal: null,
    displayMaxVal: null,
  },
];

export const TablePopover: React.FC<{
  child: ReactNode;
  content: string;
}> = ({ child, content }) => {
  const t = useTranslations("Dashboard");
  return (
    <Popover
      placement="bottom"
      arrow
      content={
        <div className="max-w-[300px] text-12 leading-5 normal-case">
          <div className="font-normal mt-0.5">{t(content)} </div>
        </div>
      }
    >
      {child}
    </Popover>
  );
};

export default function ProductsTable({
  section = "ALL",
  hideFilters = false,
  hidePagination = false,
}) {
  const { message } = App.useApp();
  const path = usePathname();
  let Columns = [
    { label: "Domain", value: "DOMAIN", checked: true },
    { label: "Country", value: "COUNTRY", checked: true },
    { label: "Traffic", value: "TRAFFIC", checked: true },
    { label: "DR", value: "DR", checked: !section.startsWith("PR_") },
    {
      label: "SI",
      value: "SI",
      checked: !section.startsWith("EXPLICIT") && !section.startsWith("PR_"),
    },
    { label: "DA", value: "DA", checked: !section.startsWith("PR_") },
    { label: "LD", value: "LD", checked: false },
    { label: "RD", value: "RD", checked: false },
    { label: "Keywords", value: "KEYWORDS", checked: false },
    {
      label: "SPS",
      value: "SS",
      checked: !section.startsWith("EXPLICIT") && !section.startsWith("PR_"),
    },
    { label: "R/L", value: "RL_RATIO", checked: !section.startsWith("PR_") },
    //{ label: "Deal", value: "SALE", checked: true },
    ...(path.includes("adv") // if advertorial page table
      ? [
          {
            label: "Linktype",
            value: "PR_LINKTYPE",
            checked: section.startsWith("PR_"),
          },
          {
            label: "Online",
            value: "PR_ONLINE_FOR",
            checked: section.startsWith("PR_"),
          },
          {
            label: "Example",
            value: "PR_EXAMPLE",
            checked: section.startsWith("PR_"),
          },
        ]
      : []),
    { label: "Price", value: "PRICE", checked: true },
  ];

  // Hide Keywords column on PR Product
  if (section.startsWith("PR_")) {
    Columns = Columns.filter((column) => column.label !== "Keywords");
  }

  const page = useRef(1);
  const recaptchaRef = useRef<ReCAPTCHA | null>(null);
  const priceDebounceTimer = useRef<NodeJS.Timeout | null>(null);

  const [initialLoad, setInitialLoad] = useState(true);

  const t = useTranslations("Dashboard");
  const lang = useLocale();
  const { customer, updateCart, cart, setCustomer } = useShared();

  const [loading, setLoading] = useState(true);
  const [expandedKeys, setExpandedKeys] = useState<any[]>([]);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [hoveredDomain, setHoveredDomain] = useState("");

  // Pagination
  const pageSize = 20;
  const [count, setCount] = useState(0);

  // Captcha
  const [pageVisitCount, setPageVisitCount] = useState(0);
  const [showCaptcha, setShowCaptcha] = useState(false);
  const [captchaCompleted, setCaptchaCompleted] = useState(false); // Set it to true to bypass captcha verification

  // Sorting
  const [sortColumn, setSortColumn] = useState("DEFAULT");
  const [sortOrder, setSortOrder] = useState<null | string>(null);

  // Filters
  const [searchInput, setSearchInput] = useState("");
  const [project, setProject] = useState<string | null>(null);
  const [qualityFilter, setQualityFilter] = useState(false);
  const [priceRange, setPriceRange] = useState<{
    min: number | null;
    max: number | null;
  }>({ min: null, max: null });
  const [statFilters, setStatFilters] = useState<IStateRange[]>(
    getInitialStatFilters()
  );
  const normalizeTypeFilter = (value: any) => {
    if (Array.isArray(value)) {
      return value[0] ?? "";
    }
    return typeof value === "string" ? value : "";
  };
  const [filters, setFilters] = useState({
    CATEGORY: [] as string[],
    LANGUAGE: [] as string[],
    COUNTRY: [] as string[],
    TREND: [] as string[],
    TYPE: [] as string[],
    TLD: [] as string[],
    EXPLICIT_CATEGORY: [] as string[],
  });

  // Other Configs
  const [editColumnModal, setEditColumnModal] = useState(false);
  const [presetsModal, setPresetsModal] = useState(false);
  const [columns, setColumns] = useState<IEditColumn[]>([]);
  const [showStatFilters, setShowStatFilters] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);

  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------

  const handleColsSave = (cols: IEditColumn[]) => {
    setColumns(cols);
    setEditColumnModal(false);
    sessionStorage.setItem("products_columns", JSON.stringify(cols));
  };

  const isHidden = (col: string) => {
    return columns.find((c) => c.value === col)?.checked == false;
  };

  const getSortOrder = (col: string) => {
    if (sortColumn === col) {
      return sortOrder;
    } else {
      return null;
    }
  };

  const filterAndOrderColumns = (
    allColumns: any[],
    columnsConfig: IEditColumn[]
  ) => {
    // Create a mapping of keys from columnsConfig to their order
    const orderMap = columnsConfig.reduce((acc, config, index) => {
      if (config.checked) {
        // @ts-ignore
        acc[config.value] = index;
      }
      return acc;
    }, {});

    // Sort the allColumns array based on the order in columnsConfig
    let sortedColumns = allColumns.sort((a, b) => {
      // @ts-ignore
      const orderA = orderMap[a.key] !== undefined ? orderMap[a.key] : Infinity;
      // @ts-ignore
      const orderB = orderMap[b.key] !== undefined ? orderMap[b.key] : Infinity;
      return orderA - orderB;
    });

    // Find the indices of the objects with dataIndex "EXPLICIT_SUBJECTS_TEMP" and "PRICE"
    const explicitIndex = sortedColumns.findIndex(
      (col) => col.dataIndex === "EXPLICIT_SUBJECTS_TEMP"
    );
    const priceIndex = sortedColumns.findIndex(
      (col) => col.dataIndex === "PRICE"
    );

    // Swap if both indices are valid
    if (
      explicitIndex !== -1 &&
      priceIndex !== -1 &&
      explicitIndex > priceIndex
    ) {
      const temp = sortedColumns[explicitIndex];
      sortedColumns[explicitIndex] = sortedColumns[priceIndex];
      sortedColumns[priceIndex] = temp;
    }

    return sortedColumns;
  };

  const handleToggleProjectFav = async (product: string) => {
    if (!!!product || !!!project) return;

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

    if (!!res?.data?.error) {
      return message.error(`${t(res?.data?.error.message)}`);
    }

    if (Array.isArray(res.data?.data?.[0]?.PROJECT_FAVORITES)) {
      // @ts-ignore
      setCustomer({
        ...customer,
        PROJECT_FAVORITES: res.data?.data?.[0]?.PROJECT_FAVORITES,
      });
    }
  };

  const handleLoadPreset = (preset: IProductTablePreset) => {
    setPresetsModal(false);
    message.success(`Preset ${preset.NAME} loaded successfully!`);

    let data = {
      page: 1,
      project: preset?.PROJECT ?? null,
      categories:
        section.startsWith("EXPLICIT") || !preset.CATEGORY
          ? []
          : preset.CATEGORY,
      languages: preset.LANGUAGE ?? [],
      countries: preset.COUNTRY ?? [],
      tlds: preset.TLD ?? [],
      trends: preset.TREND ?? [],
      types: preset.TYPE ?? [],
      priceRange: {
        max: preset.PRICE_MAX ?? null,
        min: preset.PRICE_MIN ?? null,
      },
      statFilters: statFilters.map((c) => ({
        ...c,
        ...(preset.STAT_FILTERS?.find((i) => i.key === c.key) ?? {}),
      })),
      sortColumn: preset?.SORT_COLUMN ?? sortColumn,
      sortDirection: preset?.SORT_ORDER ?? sortOrder,
      sortOrder: preset?.SORT_ORDER
        ? preset?.SORT_ORDER == "ASC"
          ? "ascend"
          : "descend"
        : sortOrder,
    };

    setProject(data.project);
    setFilters({
      CATEGORY: data.categories,
      LANGUAGE: data.languages,
      COUNTRY: data.countries,
      TLD: data.tlds,
      TREND: data.trends,
      TYPE: data.types,
      EXPLICIT_CATEGORY: [],
    });
    setStatFilters(data.statFilters);
    setPriceRange(data.priceRange);
    setSortColumn(data.sortColumn);
    setSortOrder(data.sortOrder);
    page.current = 1;
    setSearchInput("");

    setColumns(preset.COLUMNS ?? columns);
  };

  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------

  const handleTableChange = (
    pagination: TablePaginationConfig,
    _filters: any,
    sorter: SorterResult<any>
  ) => {
    if (
      pagination?.current !== page.current &&
      pagination?.current != undefined
    ) {
      page.current = pagination.current ?? 1;
      return fetchProducts();
    }

    if (sorter.field !== sortColumn || sorter.order !== sortOrder) {
      if (!!sorter?.order) {
        setSortColumn(sorter?.field as string);
        setSortOrder(sorter?.order);
      } else {
        setSortColumn("DEFAULT");
        setSortOrder(null);
      }
    }
  };

  const handleFiltersChange = (field: string) => (values: any) => {
    const _newFilters = { ...filters, [field]: values };
    page.current = 1;
    setFilters(_newFilters);
  };

  const handlePriceFilterChange = (type: "min" | "max") => (value: any) => {
    const range = { ...priceRange };
    range[type] = value === "" || Number.isNaN(+value) ? null : +value;

    if (range.min === priceRange.min && range.max === priceRange.max) return;

    if (priceDebounceTimer.current) {
      clearTimeout(priceDebounceTimer.current);
    }

    priceDebounceTimer.current = setTimeout(() => {
      page.current = 1;
      setPriceRange(range);
    }, 500);
  };

  const handleProjectSelect = (value: any) => {
    page.current = 1;
    setProject(value);
  };

  const handleReset = () => {
    page.current = 1;
    setProject(null);
    setSortColumn("DEFAULT");
    setSortOrder(null);
    setSearchInput("");
    setQualityFilter(false);
    setPriceRange({ min: null, max: null });
    setShowFavorites(false);
    setStatFilters(getInitialStatFilters());
    setFilters({
      CATEGORY: [],
      LANGUAGE: [],
      COUNTRY: [],
      TLD: [],
      TREND: [],
      TYPE: [],
      EXPLICIT_CATEGORY: [],
    });
  };

  const handleStatInputChange =
    (index: number, type: "min" | "max") => (value: any) => {
      const cleaned = typeof value === "string" ? value.trim() : value;

      if (cleaned === "" || cleaned === null || cleaned === undefined) {
        // User cleared input: set null
        setStatFilters((curr) => {
          curr[index][type] = null;
          return [...curr];
        });
        return;
      }

      const numericValue = Number(cleaned);

      // Skip if not a number
      if (isNaN(numericValue)) return;

      // Prevent unnecessary updates
      if (numericValue === statFilters[index][type]) return;

      // Clamp to range
      if (
        (type === "min" && numericValue > StatFiltersConfigs[index].max) ||
        (type === "max" && numericValue < StatFiltersConfigs[index].min)
      ) {
        return;
      }

      setStatFilters((curr) => {
        curr[index][type] = numericValue;
        return [...curr];
      });
    };

  const handleSetDisplayMinValue = (
    index: number,
    value: string | number | null
  ) => {
    setStatFilters((curr) => {
      curr[index]["displayMinVal"] = value;
      return [...curr];
    });
  };

  const handleSetDisplayMaxValue = (
    index: number,
    value: string | number | null
  ) => {
    setStatFilters((curr) => {
      curr[index]["displayMaxVal"] = value;
      return [...curr];
    });
  };

  const fetchProducts = async () => {
    try {
      setInitialLoad(false);
      if (showCaptcha && !captchaCompleted) {
        message.warning("Please complete the CAPTCHA to continue.");
        return;
      }

      setLoading(true);

      const dataToSend = {
        page: page.current,
        pageSize,
        project,
        lang,
        search: extractDomain(searchInput),
        categories: filters.CATEGORY,
        explicitCategories: filters.EXPLICIT_CATEGORY,
        countries: filters.COUNTRY,
        languages: filters.LANGUAGE,
        trends: filters.TREND,
        types: filters.TYPE,
        tlds: filters.TLD,
        statFilters,
        priceRange,
        sortColumn,
        sortDirection: sortOrder === "ascend" ? "ASC" : "DESC",
        showFavorites,
        section,
        qualityFilter,
      };

      const response = await Axios.post("/api/v2/backlinks/get", dataToSend);
      const { data, error, count } = response.data;
      // console.log({response})
      if (error) {
        throw new Error(
          error.message || "An error occurred while fetching data."
        );
      }

      setCount(count);
      setProducts(data);
    } catch (err: any) {
      console.error("Error fetching products:", err);
      message.error(
        err?.message || "Failed to fetch products. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const isInCart = (record: any) => {
    if (section.startsWith("PR_")) {
      return (
        cart.ITEMS?.findIndex((c) => c.PR_PRODUCT_ID === record.PR_ID) > -1
      );
    } else {
      return cart.ITEMS?.findIndex((c) => c.PRODUCT === record.DOMAIN) > -1;
    }
  };

  const handleSearchChange = (e: any) => {
    page.current = 1;
    setSearchInput(e.currentTarget.value);
  };

  const handleCaptchaChange = async (token: string) => {
    if (!token) {
      return;
    }

    try {
      const response = await Axios.post("/api/verify-captcha", { token });
      if (response.data.success) {
        setCaptchaCompleted(true);
        setShowCaptcha(false);
        setPageVisitCount(0);
      } else {
        console.log("CAPTCHA verification failed.");
      }
    } catch (err) {
      message.error("An error occurred during CAPTCHA verification.");
    }
  };

  const handlePageChange = (pageNo: number) => {
    page.current = pageNo;
    setPageVisitCount((prev) => prev + 1);
    setCaptchaCompleted(false);
    fetchProducts();
  };

  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------

  useEffect(() => {
    let sessionColumns = sessionStorage.getItem("products_columns");

    if (sessionColumns?.length) {
      let _cols = JSON.parse(sessionColumns);
      if (Array.isArray(_cols)) {
        setColumns(_cols);
      } else {
        setColumns(Columns);
      }
    } else {
      setColumns(Columns);
    }
  }, []);

  useEffect(() => {
    page.current = 1;
    fetchProducts();
  }, [
    qualityFilter,
    project,
    filters,
    priceRange,
    sortColumn,
    sortOrder,
    showFavorites,
  ]);

  useEffect(() => {
    if (!initialLoad) {
      const delayDebounce = setTimeout(() => {
        fetchProducts();
      }, 500);

      return () => clearTimeout(delayDebounce);
    }
  }, [searchInput]);

  useEffect(() => {
    // Show captcha modal if the user visits more than 4 pages
    if (pageVisitCount > 4 && !captchaCompleted) {
      setShowCaptcha(true);
    }
  }, [pageVisitCount, captchaCompleted]);

  // Reset CAPTCHA when the modal opens
  useEffect(() => {
    if (showCaptcha) {
      recaptchaRef.current?.reset();
      setCaptchaCompleted(false); // Reset CAPTCHA completion status
    }
  }, [showCaptcha]); // Runs when `showCaptcha` changes

  return (
    <div className={"w-full text-[#475467] " + inter.className}>
      <EditColumnsModal
        columns={columns}
        open={editColumnModal}
        onSave={handleColsSave}
        onCancel={() => setEditColumnModal(false)}
      />
      <PresetModal
        data={{
          project,
          filters,
          statFilters,
          columns,
          sortColumn,
          sortOrder,
          priceRange,
        }}
        onLoad={handleLoadPreset}
        open={presetsModal}
        onCancel={() => setPresetsModal(false)}
      />

      {/* reCAPTCHA Modal Starts*/}
      <CaptchaModal
        title={false}
        open={showCaptcha}
        className="!max-w-min "
        footer={null}
        closable={false}
      >
        <div>
          <ReCAPTCHA
            sitekey={config.recaptchaKey}
            onChange={handleCaptchaChange}
            ref={recaptchaRef}
          />
        </div>
      </CaptchaModal>
      {/* reCAPTCHA Modal Ends*/}

      {/* Filters start */}
      <div
        className={cn({
          "mt-[25px] bg-white rounded-t-[6px] px-[18px] py-[24px] space-y-[24px]":
            !hideFilters,
        })}
      >
        {section.startsWith("PR_") && (
          <div className={cn("text-[20px] font-bold text-[#2B456B]")}>
            {t("Media offers")}
          </div>
        )}

        <div
          className={cn("flex items-center justify-between", {
            hidden: hideFilters,
          })}
        >
          <div className="flex items-center gap-x-[8px] ">
            <SearchInput
              variant="filled"
              prefix={<SearchIcon />}
              placeholder={t("Search")}
              className="h-[40px]"
              value={searchInput}
              style={{ width: 340 }}
              onChange={handleSearchChange}
              allowClear={true}
            />
            <div className="flex gap-[8px] mr-[48px]">
              <Tooltip
                title={t("QUALITY_FILTER")}
                color="#475467"
                styles={{
                  body: {
                    padding: "8px 12px",
                    color: "#FFFFFF",
                  },
                }}
              >
                <div className="flex gap-[2px]">
                  <CheckBadgeIcon className="w-[18px]" />
                  <span className="whitespace-nowrap">
                    {t("Quality Filter")}
                  </span>
                </div>
              </Tooltip>
              <Switch
                checked={qualityFilter}
                onChange={() => {
                  setQualityFilter(!qualityFilter);
                }}
              />
            </div>
          </div>

          <div className="flex gap-2">
            <a
              href={
                lang === "de"
                  ? "https://www.gruender.de/steuern/steuern-sparen/"
                  : "https://www.androidheadlines.com/2025/06/the-ultimate-guide-to-fast-and-accurate-invoicing-for-small-businesses.html"
              }
              target="_blank"
            >
              <CustomButton
                className="!shadow-none !outline-none border-0 !font-medium !h-[40px] min-w-[40px] text-[#475467]"
                icon={
                  <LinkIcon className="!h-[18px] stroke-[#475467] -mr-1.5 -mt-1" />
                }
              >
                {t("Example")}
              </CustomButton>
            </a>

            <Popover
              content={<NeedHelpPopoverContent />}
              title={null}
              placement="bottomRight"
            >
              <CustomButton
                className="!shadow-none !outline-none border-0 !font-medium !h-[40px] min-w-[40px] text-[#475467]"
                icon={
                  <HeadphoneIcon className="!h-[16px] stroke-[#475467] -mr-1.5 -mt-1" />
                }
              >
                {t("Need Help?")}
              </CustomButton>
            </Popover>
          </div>
        </div>

        <div
          className={cn("flex justify-between gap-x-[8px] gap-y-[12px]", {
            hidden: hideFilters,
          })}
        >
          <div className="flex gap-x-[8px] gap-y-[12px] flex-nowrap">
            <CustomButton
              iconPosition="end"
              className="!shadow-none !outline-none border-0 !h-[40px] min-w-[40px] text-[#475467]"
              icon={
                <FilterIcon className="!h-[20px] w-[20px] stroke-[#475467] stroke-1" />
              }
              onClick={() => setShowStatFilters(!showStatFilters)}
            />

            <Tooltip
              title={t("Favorites Filter")}
              color="#475467"
              styles={{ body: { padding: "8px 12px", color: "#FFFFFF" } }}
            >
              <CustomButton
                iconPosition="end"
                className={cn(
                  "!shadow-none !outline-none border-0 !h-[40px] min-w-[40px] text-[#475467]",
                  {
                    "!bg-[#369F1719]": showFavorites,
                  }
                )}
                icon={
                  <>
                    <Show IF={showFavorites}>
                      <HeartIcon className="!h-[24px] w-[24px] stroke-[#369F17] fade-in-quick stroke-[1.5px] base-icon absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                    </Show>
                    <Show IF={!showFavorites}>
                      <HeartIcon className="!h-[24px] w-[24px] stroke-[#475467] group-hover:stroke-red-500 stroke-[1.2px]" />
                    </Show>
                  </>
                }
                onClick={() => setShowFavorites(!showFavorites)}
              />
            </Tooltip>

            <CustomButton
              onClick={() => setPresetsModal(true)}
              iconPosition="end"
              className="!shadow-none !outline-none border-0 !h-[40px] min-w-[40px] text-[#475467]"
              icon={
                <SaveIcon className="!h-[24px] w-[24px] stroke-[#475467] stroke-1" />
              }
            />

            <Tooltip title="Reset all filters">
              <CustomButton
                iconPosition="end"
                className="!shadow-none !outline-none border-0 !h-[40px] min-w-[40px] text-[#475467]"
                onClick={handleReset}
                icon={
                  <ArrowUturnLeftIcon className="!h-[22px] w-[22px] stroke-[#475467] stroke-[1.2px] outline-none" />
                }
              />
            </Tooltip>
          </div>
          <div
            className={cn(
              "!font-medium flex items-center justify-end gap-x-[8px] gap-y-[12px] flex-wrap"
            )}
          >
            <CustomSelect
              allowClear
              showSearch
              variant="filled"
              placeholder={t("Project")}
              style={{ height: 40, width: 180 }}
              options={customer?.PROJECTS?.map((p) => ({ value: p, label: p }))}
              suffixIcon={
                <ChevronDownIcon className="w-[20px] fill-[#667085]" />
              }
              value={project}
              onSelect={handleProjectSelect}
              onClear={() => handleProjectSelect(null)}
            />

            {!section.startsWith("EXPLICIT") && (
              <CustomSelect
                allowClear
                mode="multiple"
                variant="filled"
                placeholder={t("Categories")}
                style={{ height: 40, width: 180 }}
                options={Categories.map((c) => ({
                  value: c.CATEGORY,
                  label: t(c.CATEGORY),
                }))}
                suffixIcon={
                  <ChevronDownIcon className="w-[20px] fill-[#667085]" />
                }
                maxTagCount="responsive"
                value={filters.CATEGORY}
                onChange={handleFiltersChange("CATEGORY")}
                filterOption={(input, option) =>
                  option?.label.toLowerCase().includes(input.toLowerCase())
                }
                filterSort={(optionA, optionB) =>
                  (optionA?.label ?? "")
                    .toLowerCase()
                    .localeCompare((optionB?.label ?? "").toLowerCase())
                }
              />
            )}

            {/* Explcit Category */}
            {section.startsWith("EXPLICIT") && (
              <CustomSelect
                allowClear
                mode="multiple"
                variant="filled"
                placeholder={t("Categories")}
                style={{ height: 40, width: 200 }}
                options={ExplicitCategories.map((c) => ({
                  value: c.value,
                  label: t(c.label),
                }))}
                suffixIcon={
                  <ChevronDownIcon className="w-[20px] fill-[#667085]" />
                }
                maxTagCount="responsive"
                value={filters.EXPLICIT_CATEGORY}
                onChange={handleFiltersChange("EXPLICIT_CATEGORY")}
                filterOption={(input, option) =>
                  option?.label.toLowerCase().includes(input.toLowerCase())
                }
                filterSort={(optionA, optionB) =>
                  (optionA?.label ?? "")
                    .toLowerCase()
                    .localeCompare((optionB?.label ?? "").toLowerCase())
                }
              />
            )}

            <CustomSelect
              allowClear
              mode="multiple"
              variant="filled"
              placeholder={t("Country")}
              style={{ height: 40, width: 110 }}
              options={CountriesFilters.map((c) => ({ value: c, label: t(c) }))}
              suffixIcon={
                <ChevronDownIcon className="w-[20px] fill-[#667085]" />
              }
              maxTagCount="responsive"
              value={filters.COUNTRY}
              onChange={handleFiltersChange("COUNTRY")}
              filterOption={(input, option) =>
                option?.label.toLowerCase().includes(input.toLowerCase())
              }
              filterSort={(optionA, optionB) =>
                (optionA?.label ?? "")
                  .toLowerCase()
                  .localeCompare((optionB?.label ?? "").toLowerCase())
              }
            />

            <CustomSelect
              allowClear
              mode="multiple"
              variant="filled"
              placeholder={t("Language")}
              style={{ height: 40, width: 160 }}
              options={LanguagesFilter.map((l) => ({ value: l, label: t(l) }))}
              suffixIcon={
                <ChevronDownIcon className="w-[20px] fill-[#667085]" />
              }
              maxTagCount="responsive"
              value={filters.LANGUAGE}
              onChange={handleFiltersChange("LANGUAGE")}
              filterOption={(input, option) =>
                option?.label.toLowerCase().includes(input.toLowerCase())
              }
              filterSort={(optionA, optionB) =>
                (optionA?.label ?? "")
                  .toLowerCase()
                  .localeCompare((optionB?.label ?? "").toLowerCase())
              }
            />

            <CustomSelect
              allowClear
              mode="multiple"
              variant="filled"
              placeholder="TLD"
              style={{ height: 40, width: 100 }}
              options={Tlds.map((t) => ({ value: t, label: t }))}
              suffixIcon={
                <ChevronDownIcon className="w-[20px] fill-[#667085]" />
              }
              value={filters.TLD}
              onChange={handleFiltersChange("TLD")}
              maxTagCount="responsive"
              filterOption={(input, option) =>
                option?.label.toLowerCase().includes(input.toLowerCase())
              }
              filterSort={(optionA, optionB) =>
                (optionA?.label ?? "")
                  .toLowerCase()
                  .localeCompare((optionB?.label ?? "").toLowerCase())
              }
            />

            {/* <CustomSelect
              allowClear
              mode="multiple"
              variant="filled"
              placeholder="Trend"
              style={{ height: 40, width: 100 }}
              options={Trends.map((l) => ({ value: l, label: t(l) }))}
              suffixIcon={
                <ChevronDownIcon className="w-[20px] fill-[#667085]" />
              }
              maxTagCount="responsive"
              value={filters.TREND}
              onChange={handleFiltersChange("TREND")}
              filterOption={(input, option) =>
                option?.label.toLowerCase().includes(input.toLowerCase())
              }
            /> */}

            {section != "NOFOLLOW" && (
              <CustomSelect
                allowClear
                variant="filled"
                placeholder="Type"
                style={{ height: 40, width: 100 }}
                options={LinkTypes.map((l) => ({ value: l, label: t(l) }))}
                suffixIcon={
                  <ChevronDownIcon className="w-[20px] fill-[#667085]" />
                }
                maxTagCount="responsive"
                value={filters.TYPE}
                onChange={handleFiltersChange("TYPE")}
                filterOption={(input, option) =>
                  option?.label.toLowerCase().includes(input.toLowerCase())
                }
              />
            )}

            {/* Price select starts */}
            <Popover
              placement="bottom"
              arrow={false}
              trigger={["click"]}
              overlayStyle={{ border: "none" }}
              content={
                <div className="flex items-center gap-[12px]">
                  <InputNumber
                    min={0}
                    step={100}
                    type="number"
                    placeholder={t("Min")}
                    value={priceRange?.min}
                    onChange={(value) => handlePriceFilterChange("min")(value)}
                  />
                  <InputNumber
                    min={0}
                    step={100}
                    type="number"
                    placeholder={t("Max")}
                    value={priceRange?.max}
                    onChange={(value) => handlePriceFilterChange("max")(value)}
                  />
                </div>
              }
            >
              <CustomButton
                iconPosition="end"
                icon={<ChevronDownIcon className="w-[20px] fill-[#667085]" />}
                style={{ height: 40, minWidth: 90, border: "none" }}
                className={cn("!shadow-none !outline-none", {
                  "!pl-[3px]": !!priceRange.min || !!priceRange.max,
                })}
              >
                <div
                  className={cn({
                    "bg-white border border-[rgba(5,5,5,0.06)] ps-[8px] pe-[4px] rounded-[4px] flex items-center gap-[5px]":
                      !!priceRange.min || !!priceRange.max,
                  })}
                >
                  <div className="text-14">
                    {!!priceRange.min && !!priceRange.max
                      ? `${priceRange.min} - ${priceRange.max}`
                      : !!priceRange?.min
                        ? `Min: ${priceRange?.min}`
                        : !!priceRange?.max
                          ? `Max: ${priceRange?.max}`
                          : t("Price")}
                  </div>

                  {(!!priceRange.min || !!priceRange.max) && (
                    <CloseOutlined
                      className="h-[10px] w-[10px] cursor-pointer hover:opacity-80"
                      onClick={() => setPriceRange({ min: null, max: null })}
                    />
                  )}
                </div>
              </CustomButton>
            </Popover>
            {/* Price select ends */}
          </div>
        </div>

        <CustomCollapse
          ghost
          activeKey={showStatFilters ? ["true"] : []}
          items={[
            {
              key: "true",
              label: null,
              showArrow: false,
              children: (
                <div className="mt-[22px] grid grid-cols-4 gap-x-[40px] gap-y-[30px] px-[28px] py-[24px] rounded-[4px] border border-outline-2">
                  {StatFiltersConfigs.map((item, index) => (
                    <div key={index}>
                      <div className="pb-[10px]">
                        <div className="text-content text-12 text-[#475467]">
                          {t(item.label)}
                        </div>
                      </div>

                      <JointInput>
                        <Input
                          placeholder={t("Min")}
                          value={statFilters[index]?.displayMinVal ?? ""}
                          onKeyDown={(e) => {
                            const allowedKeys = [
                              "Backspace",
                              "Delete",
                              "ArrowLeft",
                              "ArrowRight",
                              "Tab",
                              ".",
                              ",", // allow dot and comma
                            ];

                            const isNumber = /^[0-9]$/.test(e.key);

                            if (!isNumber && !allowedKeys.includes(e.key)) {
                              e.preventDefault(); // block all other keys
                            }

                            // Prevent multiple commas or dots
                            const current = e.currentTarget.value;
                            if (
                              (e.key === "." &&
                                (current.includes(".") ||
                                  current.includes(","))) ||
                              (e.key === "," &&
                                (current.includes(",") ||
                                  current.includes(".")))
                            ) {
                              e.preventDefault();
                            }
                          }}
                          onChange={(e: any) => {
                            const raw = e.target.value;
                            handleSetDisplayMinValue(index, raw);

                            // Allow only digits, . or ,
                            const allowed = /^(\d+)?([.,]\d*)?$/;
                            if (!allowed.test(raw) && raw !== "") return;

                            const cleaned = raw.trim();
                            const parsed = Number(cleaned.replace(",", "."));

                            if (cleaned === "" || isNaN(parsed)) {
                              handleStatInputChange(index, "min")(null);
                            } else {
                              handleStatInputChange(index, "min")(parsed);
                            }
                          }}
                        />

                        <Input
                          placeholder={t("Max")}
                          value={statFilters[index]?.displayMaxVal ?? undefined}
                          onKeyDown={(e) => {
                            const allowedKeys = [
                              "Backspace",
                              "Delete",
                              "ArrowLeft",
                              "ArrowRight",
                              "Tab",
                              ".",
                              ",", // allow dot and comma
                            ];

                            const isNumber = /^[0-9]$/.test(e.key);

                            if (!isNumber && !allowedKeys.includes(e.key)) {
                              e.preventDefault(); // block all other keys
                            }

                            // Prevent multiple commas or dots
                            const current = e.currentTarget.value;
                            if (
                              (e.key === "." &&
                                (current.includes(".") ||
                                  current.includes(","))) ||
                              (e.key === "," &&
                                (current.includes(",") ||
                                  current.includes(".")))
                            ) {
                              e.preventDefault();
                            }
                          }}
                          onChange={(e: any) => {
                            const raw = e.target.value;
                            handleSetDisplayMaxValue(index, raw);

                            // Allow only digits, . or ,
                            const allowed = /^(\d+)?([.,]\d*)?$/;
                            if (!allowed.test(raw) && raw !== "") return;

                            const cleaned = raw.trim();
                            const parsed = Number(cleaned.replace(",", "."));

                            if (cleaned === "" || isNaN(parsed)) {
                              handleStatInputChange(index, "max")(null);
                            } else {
                              handleStatInputChange(index, "max")(parsed);
                            }
                          }}
                        />
                      </JointInput>
                    </div>
                  ))}

                  <div className="flex justify-end col-span-4">
                    <Button
                      variant="filled"
                      className={cn(
                        "group border h-[40px] w-[130px] text-14 border-[#3D50EA] text-[#3D50EA] hover:!bg-[#3D50EA] hover:!text-white"
                      )}
                      onClick={() => {
                        page.current = 1;
                        fetchProducts();
                      }}
                    >
                      {t("Apply Filters")}
                    </Button>
                  </div>
                </div>
              ),
            },
          ]}
        />
      </div>
      {/* Filters end */}

      {/* Table start */}
      <div className="rounded-b-[6px] overflow-x-auto w-full ">
        <CustomTable
          tableLayout="fixed"
          bordered={false}
          dataSource={products}
          loading={loading}
          sortDirections={["descend", "ascend"]}
          rowKey={section.startsWith("PR_") ? "PR_ID" : "ID"}
          sort
          rowClassName={(row: any) =>
            expandedKeys.includes(
              section.startsWith("PR_") ? row.PR_ID : row.ID
            )
              ? "expanded-row"
              : ""
          }
          empty={
            <Empty
              className="my-[50px]"
              // image={<EmptyIllustration />}
              description={t("No Products Found")}
            />
          }
          expandable={{
            showExpandColumn: false,
            expandRowByClick: true,
            rowExpandable: () => true,
            defaultExpandAllRows: true,
            onExpandedRowsChange: (keys) => {
              // @ts-ignore
              setExpandedKeys([...keys.map((k) => k?.toString())]);
            },
            expandedRowKeys: expandedKeys,
            expandedRowRender: (record, index, indent, expanded) => (
              <ProductExpandedRow
                data={{ record, index, indent, expanded, section, project }}
              />
            ),
          }}
          pagination={
            hidePagination
              ? false
              : {
                  position: ["bottomCenter"],
                  pageSize: pageSize,
                  onChange: (page) => handlePageChange(page),
                  total: count,
                  current: page.current,
                  showQuickJumper: false,
                  showSizeChanger: false,
                  prevIcon: () => (
                    <CustomButton
                      className="border-0"
                      icon={<ArrowLeftIcon className="h-[18px] w-[18px]" />}
                    >
                      {t("Previous Page")}
                    </CustomButton>
                  ),
                  nextIcon: () => (
                    <CustomButton
                      className="border-0"
                      iconPosition="end"
                      icon={<ArrowRightIcon className="h-[18px] w-[18px]" />}
                    >
                      {t("Next Page")}
                    </CustomButton>
                  ),
                }
          }
          // @ts-ignore
          onChange={handleTableChange}
          columns={filterAndOrderColumns(
            [
              {
                title: (
                  <div className="px-6 py-4 flex items-center justify-start">
                    <span>{t("Publisher")}</span>
                  </div>
                ),
                dataIndex: "DOMAIN",
                key: "DOMAIN",
                hidden: isHidden("DOMAIN"),
                render: (val: any, record: IProduct) => {
                  return (
                    <div
                      onMouseEnter={() => {
                        section.startsWith("PR_")
                          ? // @ts-ignore
                            setHoveredDomain(record?.PR_ID)
                          : setHoveredDomain(val);
                      }}
                      onMouseLeave={() => setHoveredDomain("")}
                      className="flex items-center justify-between"
                    >
                      <div className="flex flex-col items-start gap-[2px]">
                        <div className="flex items-center gap-[6px]">
                          <div className="text-[15px] font-semibold leading-20 whitespace-nowrap text-[#475467]">
                            {val}
                          </div>

                          <div className="flex items-center gap-[6px] min-w-[80px]">
                            <Show IF={!!record?.IS_PRIME}>
                              <Badges badge="PRIME" />
                            </Show>

                            <Show
                              IF={
                                moment(record.CREATED_AT).isAfter(
                                  moment().subtract(21, "days")
                                ) || section === "NEW"
                              }
                            >
                              <Badges badge="NEW" />
                            </Show>

                            <Show
                              IF={
                                !!record?.LINK_PROFILES &&
                                record?.LINK_PROFILES?.length > 0
                              }
                            >
                              <Popover
                                placement="top"
                                overlayClassName="ant-popover-dark"
                                content={
                                  <div className="text-center text-[#475467] max-w-[300px]">
                                    {t("The following projects already have a")}
                                    <br /> {t("backlink from this publisher:")}
                                    <br />
                                    <span className="font-bold">
                                      {record.LINK_PROFILES?.join(", ")}
                                    </span>
                                  </div>
                                }
                              >
                                <div className="h-[20px] w-[20px] rounded-full flex items-center justify-center bg-[#e6f4ff]">
                                  <ExclamationIcon className="h-[14px] w-[14px] stroke-[#0958d9] stroke-[1px]" />
                                </div>
                              </Popover>
                            </Show>

                            <Show IF={!!record?.SALE && record?.SALE > 0}>
                              <Badges badge="SALE" />
                            </Show>

                            <Show IF={!!record?.PR_HOMEPAGE_FEATURED}>
                              <Badges badge="PR_HOMEPAGE_FEATURED" />
                            </Show>

                            <Show
                              IF={record?.PR_TAGLINE_1 === "24_Hours_Homepage"}
                            >
                              <Badges badge="24H" />
                            </Show>

                            <Show
                              IF={
                                record?.PR_TAGLINE_1 === "2000_Article_Views" ||
                                record?.PR_TAGLINE_1 === "4000_Article_Views"
                              }
                            >
                              <Badges badge="VIEWS" />
                            </Show>

                            <Show
                              IF={
                                record?.PR_TAGLINE_1 ===
                                "500000_Impressions_Homepage_Relevant"
                              }
                            >
                              <Badges badge="IMPRESSIONS" />
                            </Show>
                          </div>
                        </div>

                        <div className="flex gap-2 items-center">
                          <div className="text-[13px] font-normal leading-20 opacity-75 whitespace-nowrap">
                            {record.NEW_CATEGORIES?.split(", ")
                              .join(",")
                              .split(",")
                              .map((c) => t(c))
                              .join(", ")}
                          </div>
                          <Show IF={!!record.NEW_TAGS?.length}>
                            <Tooltip
                              title={record.NEW_TAGS}
                              color="#475467"
                              styles={{
                                body: {
                                  padding: "8px 12px",
                                  color: "#FFFFFF",
                                },
                              }}
                            >
                              <Tag
                                color="blue"
                                className="!rounded-xl !h-[18px] flex items-center justify-center leading-4.5!"
                              >
                                +{record.NEW_TAGS?.split(",").length}
                              </Tag>
                            </Tooltip>
                          </Show>
                        </div>
                      </div>

                      <div
                        className={cn("flex items-center gap-2", {
                          "opacity-0": section.startsWith("PR_")
                            ? hoveredDomain !== record?.PR_ID
                            : hoveredDomain !== val,
                        })}
                      >
                        <CustomButton
                          icon={
                            <CopyIcon2 className="stroke-[#475467BF] h-[18px] w-[18px] " />
                          }
                          className={cn(
                            "hover-icon-75 border-0 !h-[38px] !w-[38px] !p-0  hover:!bg-white "
                          )}
                          onClick={(e) => {
                            e?.stopPropagation();
                            message.success("Copied to clipboard!");
                            copy(record?.DOMAIN);
                          }}
                        />
                        <CustomButton
                          icon={
                            <ExportIcon className="stroke-[#475467BF] h-[18px] w-[18px]" />
                          }
                          target="_blank"
                          href={`https://${record?.DOMAIN}`}
                          className={cn(
                            "hover-icon-75 border-0 !h-[38px] !w-[38px] !p-0  hover:!bg-white "
                          )}
                          onClick={(e) => {
                            e?.stopPropagation();
                          }}
                        />
                      </div>
                    </div>
                  );
                },
              },
              {
                title: (
                  <Tooltip
                    title={
                      <div className="text-12 leading-5">
                        {t("COUNTRY_TOOLTIP")}
                      </div>
                    }
                    placement="bottom"
                    color="#475467"
                    styles={{
                      body: {
                        padding: "8px 12px",
                        color: "#FFFFFF",
                      },
                    }}
                  >
                    <div className="px-5 py-4 flex items-center justify-start">
                      <span>{t("Country")}</span>
                    </div>
                  </Tooltip>
                ),
                dataIndex: "COUNTRY",
                key: "COUNTRY",
                width: 80,
                hidden: isHidden("COUNTRY"),
                render: (value: any) =>
                  value ? (
                    <img
                      className="h-[16px] min-w-[22px] w-[22px] rounded-[2.5px] shadow-[0px_2px_3px_0px rgba(0,0,0,0.10)]"
                      src={`/assets/svg/flags-icons/${Countries?.find(
                        (i) => i.country_name === value
                      )?.country_code?.toLowerCase()}.svg`}
                    />
                  ) : (
                    " -"
                  ),
              },
              {
                title: (
                  <Tooltip
                    title={
                      <div className="text-12 leading-5">
                        {t("ORGANIC_TRAFFIC_TOOLTIP")}
                      </div>
                    }
                    placement="bottom"
                    color="#475467"
                    styles={{
                      body: {
                        padding: "8px 12px",
                        color: "#FFFFFF",
                      },
                    }}
                  >
                    <div className="px-5 py-4 flex items-center justify-end">
                      <span>{t("Traffic")}</span>
                      <SortIcon />
                    </div>
                  </Tooltip>
                ),
                dataIndex: "TRAFFIC",
                key: "TRAFFIC",
                align: "right",
                sorter: true,
                width: 120,
                hidden: isHidden("TRAFFIC"),
                sortOrder: getSortOrder("TRAFFIC"),
                sortIcon: () => {},
                showSorterTooltip: false,
                render: (val: any, record: IProduct) =>
                  val ? (
                    <div className="flex text-[15px] items-center justify-end gap-[6px]">
                      {!!record.TRAFFIC_HISTORY_TREND && (
                        <TrendIcon trend={record.TRAFFIC_HISTORY_TREND} />
                      )}
                      <span>{formatNumber(val, lang)}</span>
                    </div>
                  ) : (
                    " -"
                  ),
              },
              {
                title: (
                  <Tooltip
                    title={
                      <div className="text-12 leading-5">
                        {t("DOMAIN_RATING_TOOLTIP")}
                      </div>
                    }
                    placement="bottom"
                    color="#475467"
                    styles={{
                      body: {
                        padding: "8px 12px",
                        color: "#FFFFFF",
                      },
                    }}
                  >
                    <div className="px-5 py-4 flex items-center justify-end">
                      <span>{t("DR")}</span>
                      <SortIcon />
                    </div>
                  </Tooltip>
                ),
                dataIndex: "DR",
                key: "DR",
                align: "center",
                sorter: true,
                width: 85,
                hidden: isHidden("DR"),
                sortOrder: getSortOrder("DR"),
                sortIcon: () => {},
                showSorterTooltip: false,
                render: (val: any) => (
                  <div className="text-[15px]">{val ?? " -"}</div>
                ),
              },
              {
                title: (
                  <Tooltip
                    title={
                      <div className="text-12 leading-5">
                        {t("VISIBILITY_INDEX_TOOLTIP")}
                      </div>
                    }
                    placement="bottom"
                    color="#475467"
                    styles={{
                      body: {
                        padding: "8px 12px",
                        color: "#FFFFFF",
                      },
                    }}
                  >
                    <div className="px-5 py-4 flex items-center justify-end">
                      <span>{t("SI")}</span>
                      <SortIcon />
                    </div>
                  </Tooltip>
                ),
                dataIndex: "SI",
                key: "SI",
                align: "right",
                sorter: true,
                width: 90,
                hidden: isHidden("SI"),
                sortOrder: getSortOrder("SI"),
                sortIcon: () => {},
                showSorterTooltip: false,
                render: (val: any) => (
                  <div className="text-[15px]">{val?.toFixed(2) ?? " -"}</div>
                ),
              },
              {
                title: (
                  <Tooltip
                    title={
                      <div className="text-12 leading-5">
                        {t("DOMAIN_AUTHORITY_TOOLTIP")}
                      </div>
                    }
                    placement="bottom"
                    color="#475467"
                    styles={{
                      body: {
                        padding: "8px 12px",
                        color: "#FFFFFF",
                      },
                    }}
                  >
                    <div className="px-5 py-4 flex items-center justify-end">
                      <span>{t("DA")}</span>
                      <SortIcon />
                    </div>
                  </Tooltip>
                ),
                dataIndex: "DA",
                key: "DA",
                align: "center",
                sorter: true,
                width: 90,
                hidden: isHidden("DA"),
                sortOrder: getSortOrder("DA"),
                sortIcon: () => {},
                showSorterTooltip: false,
                render: (val: any) => (
                  <div className="text-[15px]">{val ?? " -"}</div>
                ),
              },
              {
                title: (
                  <Tooltip
                    title={
                      <div className="text-12 leading-5">
                        {t("SPAM_SCORE_TOOLTIP")}
                      </div>
                    }
                    placement="bottom"
                    color="#475467"
                    styles={{
                      body: {
                        padding: "8px 12px",
                        color: "#FFFFFF",
                      },
                    }}
                  >
                    <div className="px-4 py-4 flex items-center justify-end">
                      <span>{t("SPS")}</span>
                      <SortIcon />
                    </div>
                  </Tooltip>
                ),
                dataIndex: "SS",
                key: "SS",
                align: "center",
                sorter: true,
                width: 85,
                hidden: isHidden("SS") || section === "DEALS",
                sortOrder: getSortOrder("SS"),
                sortIcon: () => {},
                showSorterTooltip: false,
                render: (val: any) => (
                  <div className="text-[15px]">
                    {val != null ? val + "%" : " -"}
                  </div>
                ),
              },
              {
                title: (
                  <Tooltip
                    title={
                      <div className="text-12 leading-5">
                        {t("LINKED_DOMAINS_TOOLTIP")}
                      </div>
                    }
                    placement="bottom"
                    color="#475467"
                    styles={{
                      body: {
                        padding: "8px 12px",
                        color: "#FFFFFF",
                      },
                    }}
                  >
                    <div className="px-5 py-4 flex items-center justify-end">
                      <span>{t("LD")}</span>
                      <SortIcon />
                    </div>
                  </Tooltip>
                ),
                dataIndex: "LD",
                key: "LD",
                align: "right",
                sorter: true,
                width: 110,
                hidden: isHidden("LD"),
                sortOrder: getSortOrder("LD"),
                sortIcon: () => {},
                showSorterTooltip: false,
                render: (val: any) => (
                  <div className="text-[15px]">
                    {val ? formatNumber(val, lang) : " -"}
                  </div>
                ),
              },
              {
                title: (
                  <Tooltip
                    title={
                      <div className="text-12 leading-5">
                        {t("REFERRING_DOMAINS_TOOLTIP")}
                      </div>
                    }
                    placement="bottom"
                    color="#475467"
                    styles={{
                      body: {
                        padding: "8px 12px",
                        color: "#FFFFFF",
                      },
                    }}
                  >
                    <div className="px-5 py-4 flex items-center justify-end">
                      <span>{t("RD")}</span>
                      <SortIcon />
                    </div>
                  </Tooltip>
                ),
                dataIndex: "RD",
                key: "RD",
                align: "right",
                sorter: true,
                width: 120,
                hidden: isHidden("RD"),
                sortOrder: getSortOrder("RD"),
                sortIcon: () => {},
                showSorterTooltip: false,
                render: (val: any) => (
                  <div className="text-[15px]">
                    {val ? formatNumber(val, lang) : " -"}
                  </div>
                ),
              },
              {
                title: (
                  <Tooltip
                    title={
                      <div className="text-12 leading-5">
                        {t("ORGANIC_KEYWORDS_TOOLTIP")}
                      </div>
                    }
                    placement="bottom"
                    color="#475467"
                    styles={{
                      body: {
                        padding: "8px 12px",
                        color: "#FFFFFF",
                      },
                    }}
                  >
                    <div className="px-5 py-4 flex items-center justify-end">
                      <span>{t("Keywords")}</span>
                      <SortIcon />
                    </div>
                  </Tooltip>
                ),
                dataIndex: "KEYWORDS",
                key: "KEYWORDS",
                align: "right",
                sorter: true,
                width: 115,
                hidden: isHidden("KEYWORDS") || section.startsWith("PR_"),
                sortOrder: getSortOrder("KEYWORDS"),
                sortIcon: () => {},
                showSorterTooltip: false,
                render: (val: any) => (
                  <div className="text-[15px]">
                    {val ? formatNumber(val, lang) : " -"}
                  </div>
                ),
              },
              // Explicit
              {
                title: (
                  <Tooltip
                    title={
                      <div className="text-12 leading-5">
                        {t("EXPLICIT_SUBJECTS_TOOLTIP")}
                      </div>
                    }
                    placement="bottom"
                    color="#475467"
                    styles={{
                      body: {
                        padding: "8px 12px",
                        color: "#FFFFFF",
                      },
                    }}
                  >
                    <div className="px-4 py-4 flex items-center justify-center">
                      <span>{t("Explicit Topics")}</span>
                      <SortIcon />
                    </div>
                  </Tooltip>
                ),
                dataIndex: "EXPLICIT_SUBJECTS_TEMP",
                key: "EXPLICIT",
                sorter: false,
                width: 200,
                hidden: !section.startsWith("EXPLICIT"),
                render: (val: any) => {
                  const EXPLICIT_SUBJECTS = val
                    ?.split(",")
                    .map((subject: string) => subject.trim());

                  return (
                    <div className="flex items-center gap-3">
                      <Tooltip
                        placement="top"
                        title={t("Gambling/Casino")}
                        color="#475467"
                        styles={{
                          body: {
                            padding: "8px 12px",
                            color: "#FFFFFF",
                          },
                        }}
                      >
                        <DiceIcon
                          className={cn({
                            "stroke-[#C5CBD4]":
                              !!!EXPLICIT_SUBJECTS?.includes("Gambling/Casino"),
                          })}
                        />
                      </Tooltip>

                      <Tooltip
                        placement="top"
                        title={t("CBD/Cannabis")}
                        color="#475467"
                        styles={{
                          body: {
                            padding: "8px 12px",
                            color: "#FFFFFF",
                          },
                        }}
                      >
                        <CbdIcon
                          className={cn({
                            "stroke-[#C5CBD4]":
                              !!!EXPLICIT_SUBJECTS?.includes("CBD/Cannabis"),
                          })}
                        />
                      </Tooltip>

                      <Tooltip
                        placement="top"
                        title={t("Tobacco/Vape")}
                        color="#475467"
                        styles={{
                          body: {
                            padding: "8px 12px",
                            color: "#FFFFFF",
                          },
                        }}
                      >
                        <TobaccoIcon
                          className={cn({
                            "stroke-[#C5CBD4]":
                              !!!EXPLICIT_SUBJECTS?.includes("Tobacco/Vape"),
                          })}
                        />
                      </Tooltip>

                      <Tooltip
                        placement="top"
                        title={t("Crypto/Forex")}
                        color="#475467"
                        styles={{
                          body: {
                            padding: "8px 12px",
                            color: "#FFFFFF",
                          },
                        }}
                      >
                        <BtcIcon
                          className={cn({
                            "stroke-[#C5CBD4]":
                              !!!EXPLICIT_SUBJECTS?.includes("Crypto/Forex"),
                          })}
                        />
                      </Tooltip>

                      <Tooltip
                        placement="top"
                        title={t("Adult/Dating")}
                        color="#475467"
                        styles={{
                          body: {
                            padding: "8px 12px",
                            color: "#FFFFFF",
                          },
                        }}
                      >
                        <div>
                          <AdultIcon
                            stroke={
                              !!!EXPLICIT_SUBJECTS?.some((subject: string) =>
                                ["EROTIC", "Adult/Dating"].includes(subject)
                              )
                                ? "#C5CBD4"
                                : "#475467"
                            }
                            fill={
                              !!!EXPLICIT_SUBJECTS?.some((subject: string) =>
                                ["EROTIC", "Adult/Dating"].includes(subject)
                              )
                                ? "#C5CBD4"
                                : "#475467"
                            }
                          />
                        </div>
                      </Tooltip>
                    </div>
                  );
                },
              },
              // RL Ratio
              {
                title: (
                  <Tooltip
                    title={
                      <div className="text-12 leading-5">
                        {t("RL_RATIO_TOOLTIP")}
                      </div>
                    }
                    placement="bottom"
                    color="#475467"
                    styles={{
                      body: {
                        padding: "8px 12px",
                        color: "#FFFFFF",
                      },
                    }}
                  >
                    <div className="px-4 py-4 flex items-center justify-end">
                      <span>{t("R/L")}</span>
                      <SortIcon />
                    </div>
                  </Tooltip>
                ),
                dataIndex: "RL_RATIO",
                key: "RL_RATIO",
                align: "right",
                sorter: true,
                width: 90,
                hidden: isHidden("RL_RATIO"),
                sortOrder: getSortOrder("RL_RATIO"),
                sortIcon: () => {},
                showSorterTooltip: false,
                render: (val: any) => (
                  <div className="text-[15px]">
                    {val ? (+val)?.toFixed(2) : " -"}
                  </div>
                ),
              },
              // Linktype
              {
                title: (
                  <Tooltip
                    title={
                      <div className="text-12 leading-5">
                        {t("LINKTYPE_TOOLTIP")}
                      </div>
                    }
                    placement="bottom"
                    color="#475467"
                    styles={{
                      body: {
                        padding: "8px 12px",
                        color: "#FFFFFF",
                      },
                    }}
                  >
                    <div className="px-4 py-4 flex items-center justify-end">
                      <span>{t("Linktype")}</span>
                      <SortIcon />
                    </div>
                  </Tooltip>
                ),
                dataIndex: "PR_LINKTYPE",
                key: "PR_LINKTYPE",
                align: "left",
                sorter: true,
                width: 90,
                hidden: isHidden("PR_LINKTYPE") || !section.startsWith("PR_"),
                sortOrder: getSortOrder("RL_RATIO"),
                sortIcon: () => {},
                showSorterTooltip: false,
                render: (val: any) => (
                  <div className="text-[15px] whitespace-nowrap">{val}</div>
                ),
              },
              // Online
              {
                title: (
                  <Tooltip
                    title={
                      <div className="text-12 leading-5">
                        {t("ONLINE_TOOLTIP")}
                      </div>
                    }
                    placement="bottom"
                    color="#475467"
                    styles={{
                      body: {
                        padding: "8px 12px",
                        color: "#FFFFFF",
                      },
                    }}
                  >
                    <div className="px-4 py-4 flex items-center justify-end">
                      <span>{t("Online")}</span>
                      <SortIcon />
                    </div>
                  </Tooltip>
                ),
                dataIndex: "PR_ONLINE_FOR",
                key: "PR_ONLINE_FOR",
                align: "left",
                sorter: true,
                width: 90,
                hidden: isHidden("PR_ONLINE_FOR") || !section.startsWith("PR_"),
                // sortOrder: getSortOrder("RL_RATIO"),
                sortIcon: () => {},
                showSorterTooltip: false,
                render: (val: any) => (
                  <div className="text-[15px] whitespace-nowrap">
                    {t("1 year")}
                  </div>
                ),
              },
              // Example
              {
                title: (
                  <Tooltip
                    title={
                      <div className="text-12 leading-5">
                        {t("EXAMPLE_TOOLTIP")}
                      </div>
                    }
                    placement="bottom"
                    color="#475467"
                    styles={{
                      body: {
                        padding: "8px 12px",
                        color: "#FFFFFF",
                      },
                    }}
                  >
                    <div className="px-4 py-4 flex items-center justify-center">
                      <span className="whitespace-nowrap">
                        {t("Article Sample")}
                      </span>
                      <SortIcon />
                    </div>
                  </Tooltip>
                ),
                dataIndex: "PR_EXAMPLE",
                key: "PR_EXAMPLE",
                align: "left",
                sorter: true,
                width: 90,
                hidden: isHidden("PR_EXAMPLE") || !section.startsWith("PR_"),
                // sortOrder: getSortOrder("RL_RATIO"),
                sortIcon: () => {},
                showSorterTooltip: false,
                render: (val: any) => (
                  <div
                    className="text-[15px]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {!!val ? (
                      <a href={val} target="_blank">
                        {t("View")}
                      </a>
                    ) : (
                      "-"
                    )}
                  </div>
                ),
              },
              // Price
              {
                title: (
                  <div className="px-5 py-4 flex items-center justify-end">
                    <span>{t("Price")}</span>
                    <SortIcon />
                  </div>
                ),
                dataIndex: "PRICE",
                key: "PRICE",
                align: "right",
                sorter: true,
                width: 115,
                hidden: isHidden("PRICE"),
                sortOrder: getSortOrder("PRICE"),
                sortIcon: () => {},
                showSorterTooltip: false,
                render: (val: any, record: IProduct) => (
                  <div className="flex flex-col">
                    <div className="text-[#369F17] text-[15px] leading-20 font-semibold font-default whitespace-nowrap">
                      {formatNumber(Math.round(record.FINAL_PRICE), lang)} €
                    </div>
                    <div
                      hidden={
                        !!!record.FINAL_PRICE ||
                        record.PRICE - record.FINAL_PRICE < 1
                      }
                      className="text-[#475467] line-through text-12 leading-20 font-semibold font-default whitespace-nowrap"
                    >
                      {formatNumber(Math.round(record.PRICE), lang)} €
                    </div>
                  </div>
                ),
              },
              // Deals
              {
                title: (
                  <div className="px-4 py-4 flex items-center justify-end">
                    <span>{t("Deal")}</span>
                    <SortIcon />
                  </div>
                ),
                dataIndex: "SALE",
                key: "SALE",
                align: "right",
                sorter: true,
                width: 115,
                // hidden: isHidden("SALE"),
                hidden: section !== "DEALS" && section !== "EXPLICIT_DEALS",
                sortOrder: getSortOrder("SALE"),
                sortIcon: () => {},
                showSorterTooltip: false,
                render: (val: any, record: IProduct) => (
                  <div className="flex flex-col">
                    <div className="text-[#369F17] text-[15px] leading-20 font-semibold font-default whitespace-nowrap">
                      -
                      {formatNumber(
                        Math.round(
                          section === "EXPLICIT_DEALS"
                            ? record.EXPLICIT_SALE
                            : record.SALE
                        ),
                        lang
                      )}
                      %
                    </div>
                  </div>
                ),
              },
              {
                title: (
                  <div className="px-6 py-4 flex items-center justify-end">
                    <CustomButton
                      className="h-[30px] w-[30px] p-0 border-0"
                      icon={
                        <SettingsIcon className="stroke-[#475467] h-[14px] w-[14px]" />
                      }
                      onClick={() => setEditColumnModal(true)}
                    />
                  </div>
                ),
                key: "actions",
                align: "right",
                width: 138,
                render: (val: any, record: any) => (
                  <div
                    className="flex items-center justify-end gap-[12px]"
                    onClick={(e) => e?.stopPropagation()}
                  >
                    <Show IF={!!!project}>
                      <FavoriteDropdown
                        product={record.DOMAIN}
                        render={(isFav) => (
                          <CustomButton
                            iconPosition="end"
                            className={cn(
                              "border-0 h-[38px] min-w-[38px] text-[#475467] relative group",
                              {
                                "!bg-[#369F1719]": isFav,
                              }
                            )}
                            icon={
                              <>
                                <Show IF={isFav}>
                                  <HeartAddedIcon className="h-[18px] w-[18px] stroke-[#369F17] fade-in-quick stroke-[1.5px] base-icon absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                                </Show>
                                <Show IF={!isFav}>
                                  <HeartAddIcon className="h-[18px] w-[18px] stroke-[#475467] group-hover:stroke-red-500 stroke-1" />
                                </Show>
                              </>
                            }
                          />
                        )}
                      />
                    </Show>

                    <Show
                      IF={
                        !!project &&
                        customer.PROJECT_FAVORITES?.findIndex(
                          (i) =>
                            i.PROJECT === project &&
                            i.PRODUCTS.includes(record.DOMAIN)
                        ) > -1
                      }
                    >
                      <OnClickLoading key="unfav">
                        <CustomButton
                          iconPosition="end"
                          className="border-0 h-[38px] min-w-[38px] text-[#475467] !bg-[#369F1719] hover:!bg-[#BC1D1219] relative hover-icon-change"
                          icon={
                            <>
                              <HeartAddedIcon className="h-[18px] w-[18px] stroke-[#369F17] fade-in-quick stroke-[1.5px] base-icon absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                              <XCircledIcon className="h-[18px] w-[18px] stroke-[#BC1D12] stroke-[1.5px] hover-icon absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                            </>
                          }
                          onClick={(e) => {
                            e?.stopPropagation();
                            handleToggleProjectFav(record.DOMAIN);
                          }}
                        />
                      </OnClickLoading>
                    </Show>

                    <Show
                      IF={
                        !!project &&
                        customer.PROJECT_FAVORITES?.findIndex(
                          (i) =>
                            i.PROJECT === project &&
                            i.PRODUCTS.includes(record.DOMAIN)
                        ) === -1
                      }
                    >
                      <OnClickLoading key="fav">
                        <CustomButton
                          iconPosition="end"
                          className="border-0 h-[38px] min-w-[38px] text-[#475467] hover:!bg-white"
                          icon={
                            <HeartAddIcon className="h-[18px] w-[18px] stroke-[#475467] stroke-1 fade-in-quick" />
                          }
                          onClick={(e) => {
                            e?.stopPropagation();
                            handleToggleProjectFav(record.DOMAIN);
                          }}
                        />
                      </OnClickLoading>
                    </Show>

                    {isInCart(record) ? (
                      <OnClickLoading key="remove">
                        <CustomButton
                          iconPosition="end"
                          className="border-0 h-[38px] min-w-[38px] text-[#475467] !bg-[#369F1719] hover:!bg-[#BC1D1219] relative hover-icon-change"
                          icon={
                            <>
                              <SelectIcon className="h-[18px] w-[18px] stroke-[#369F17] fade-in-quick stroke-[1.5px] base-icon absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                              <XCircledIcon className="h-[18px] w-[18px] stroke-[#BC1D12] stroke-[1.5px] hover-icon absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                            </>
                          }
                          onClick={(e) => {
                            e?.stopPropagation();
                            section.startsWith("PR_")
                              ? updateCart("REMOVE", [
                                  {
                                    PRODUCT: record.DOMAIN,
                                    PR_PRODUCT_ID: record.PR_ID,
                                  },
                                ])
                              : updateCart("REMOVE", [
                                  { PRODUCT: record.DOMAIN },
                                ]);
                          }}
                        />
                      </OnClickLoading>
                    ) : (
                      <OnClickLoading key="add">
                        <Button
                          iconPosition="end"
                          className="h-[38px] min-w-[38px] border-0 rounded-md !bg-primary hover:!bg-primary/60"
                          icon={
                            <CartIcon className="fade-in-quick h-[18px] w-[18px] stroke-white -ml-[1px]" />
                          }
                          onClick={(e) => {
                            e?.stopPropagation();
                            updateCart("ADD", [
                              {
                                PRODUCT: record.DOMAIN,
                                EXPLICIT_CONTENT:
                                  section.startsWith("EXPLICIT"),
                                IS_PRIME: record.IS_PRIME,
                                PR_PRODUCT_ID: record.PR_ID,
                              },
                            ]);
                          }}
                        />
                      </OnClickLoading>
                    )}
                  </div>
                ),
              },
            ],
            columns
          )}
        />
      </div>
      {/* Table end */}
    </div>
  );
}

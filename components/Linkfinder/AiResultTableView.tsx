"use client";

import { useLocale, useTranslations } from "next-intl";
import React, { useEffect, useRef, useState } from "react";
import {
  CloudDownloadIcon,
  FilterIcon,
  LinkIcon,
  QuestionMarkCircleIcon,
  SaveIcon,
} from "../Icons";
import LinkFinderProductsTable from "../Tables/LinkFinderProductsTable";
import Button from "../Customized/Button";
import Axios from "@/utils/axios";
import clsx from "clsx";
import {
  downloadRecommendedProductsCSVNew,
  formatCommas,
} from "@/utils/functions";
import {
  ArrowTrendingUpIcon,
  ArrowUturnLeftIcon,
  ChatBubbleLeftRightIcon,
  ChevronDownIcon,
  LightBulbIcon,
  PhoneArrowUpRightIcon,
} from "@heroicons/react/24/outline";

import {
  Collapse,
  Dropdown,
  Input,
  InputNumber,
  MenuProps,
  message,
  Popover,
  Tooltip,
} from "antd";
import { IStateRange } from "@/types/filter";
import { Link } from "@/i18n/routing";
import { useParams, useSearchParams } from "next/navigation";
import { useTheme } from "@/components/theme-provider";
import Categories from "@/data/categories";
import LinkfinderPresetModal from "../Modals/Others/LinkfinderPresetModal";
import { IProductTablePreset } from "@/types/presets";
import { TCompetitor, TSearchData } from "@/types/search";
import Show from "../Others/Show";
import { CloseOutlined } from "@ant-design/icons";
import {
  CustomCollapse,
  JointInput,
  JointInputPrice,
  StyledCheckbox,
  StyledPagination,
  StyledSelect,
} from "@/styles/LinkfinderTableStyles";
import { createGlobalStyle } from "styled-components";

const DropdownStyles = createGlobalStyle`
  .ant-select-dropdown.linkfinder-dropdown-dark {
    background-color: #0c111d !important;
    border: 1px solid #383c46;
  }
  
  .ant-select-dropdown.linkfinder-dropdown-dark .ant-select-item {
    color: #fff !important;
  }

  .ant-select-dropdown.linkfinder-dropdown-dark .ant-select-item-option-active {
    background-color: #1f2937 !important;
  }

  .ant-select-dropdown.linkfinder-dropdown-dark .ant-select-item-option-selected {
    background-color: #383c46 !important;
    color: #e1ff00 !important;
  }
  
  .ant-select-dropdown.linkfinder-dropdown-dark .ant-empty-description {
    color: #667085 !important;
  }
`;

type TSuggestionFilters = {
  COMPETITORS_LINK: string[];
  IS_LINKFINDER_SUGGESTION: boolean;
  IS_TOPIC_RELEVANT: boolean;
  IS_COMPETITOR_LINK: boolean;
};

const StatFiltersConfigs = [
  {
    key: "DR",
    label: "Domain Rating",
    translationKey: "linkfinder_stat_domain_rating",
    min: 0,
    max: 100,
    step: 5,
  },
  {
    key: "DA",
    label: "Domain Authority",
    translationKey: "linkfinder_stat_domain_authority",
    min: 0,
    max: 100,
    step: 5,
  },
  {
    key: "SI",
    label: "Visibility index",
    translationKey: "linkfinder_stat_visibility_index",
    min: 0,
    max: 1000,
    step: 1,
  },
  {
    key: "RD",
    label: "Referring Domains",
    translationKey: "linkfinder_stat_referring_domains",
    min: 0,
    max: 1000000,
    step: 100,
  },
  {
    key: "TRAFFIC",
    label: "Traffic",
    translationKey: "linkfinder_stat_traffic",
    min: 0,
    max: 300000000,
    step: 1000,
  },
  {
    key: "LD",
    label: "Linked Domains",
    translationKey: "linkfinder_stat_linked_domains",
    min: 0,
    max: 7000000,
    step: 1000,
  },
  {
    key: "SS",
    label: "Spam Score",
    translationKey: "linkfinder_stat_spam_score",
    min: 0,
    max: 100,
    step: 5,
  },
  {
    key: "RL_RATIO",
    label: "R/L Ratio",
    translationKey: "linkfinder_stat_rl_ratio",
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

const SUGGESTION_FILTERS: TSuggestionFilters = {
  COMPETITORS_LINK: [],
  IS_LINKFINDER_SUGGESTION: false,
  IS_TOPIC_RELEVANT: false,
  IS_COMPETITOR_LINK: false,
};

const formatCategoryTranslationKey = (value: string) =>
  `linkfinder_cat_${value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")}`;

type AiResultTableViewProps = {
  isExplicitSearch: boolean;
  competitors: TCompetitor[];
};

const AiResultTableView = ({
  isExplicitSearch,
  competitors,
}: AiResultTableViewProps) => {
  const t = useTranslations("global");
  const lang = useLocale();
  const { darkMode } = useTheme();
  // const searchParams = useSearchParams();
  // const searchId = searchParams.get("searchId");
  const params = useParams();
  const searchId = params.searchId;

  const [showPresetModal, setShowPresetModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchData, setSearchData] = useState<TSearchData | null>(null);
  const [products, setProducts] = useState([]);
  const [productsCount, setProductsCount] = useState(0);
  const [showStatFilters, setShowStatFilters] = useState(false);

  const [showExplicitOnly, setShowExplicitOnly] = useState(isExplicitSearch);
  const [sorting, setSorting] = useState({ col: "", asc: false });

  const [priceRange, setPriceRange] = useState<{
    min: number | null;
    max: number | null;
  }>({ min: null, max: null });

  const [suggestionFilters, setSuggestionFilters] = useState({
    ...SUGGESTION_FILTERS,
  });

  const [statFilters, setStatFilters] = useState<IStateRange[]>(
    getInitialStatFilters()
  );

  const [categories, setCategories] = useState<string[]>([]);

  // pagination
  const pageSize = 20;
  const pageRef = useRef(1);

  const COMPETITORS_ITEMS: MenuProps["items"] =
    competitors.map((item, i) => {
      const isChecked = suggestionFilters.COMPETITORS_LINK.includes(
        item.DOMAIN
      );

      return {
        key: i,
        label: (
          <div className="flex items-center gap-2">
            <StyledCheckbox
              darkMode={darkMode}
              onClick={(e) => e.stopPropagation()}
              className="text-14 font-normal text-content"
              checked={isChecked}
              onChange={(e) => {
                setSuggestionFilters((prev) => {
                  const newLinks = e.target.checked
                    ? [...prev.COMPETITORS_LINK, item.DOMAIN]
                    : prev.COMPETITORS_LINK.filter(
                        (domain) => domain !== item.DOMAIN
                      );

                  const updated = {
                    ...prev,
                    COMPETITORS_LINK: newLinks,
                  };

                  return updated;
                });
              }}
            >
              <span onClick={(e) => e.stopPropagation()}>{item.DOMAIN}</span>
            </StyledCheckbox>
          </div>
        ),
      };
    }) || [];

  const SUGGESTION_ITEMS: MenuProps["items"] = [
    {
      key: 1,
      label: (
        <div className="flex items-center gap-2">
          <StyledCheckbox
            darkMode={darkMode}
            onClick={(e) => e.stopPropagation()}
            className="text-14 font-normal text-content"
            checked={suggestionFilters.IS_LINKFINDER_SUGGESTION}
            onChange={(e) => {
              handleSuggestionFilterChange("IS_LINKFINDER_SUGGESTION");
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex gap-[2px] h-5 items-center whitespace-nowrap border border-orange-500 bg-orange-500 text-white! text-10 font-semibold px-1.5 rounded-full"
            >
              <LightBulbIcon className="h-[12px] w-[12px] stroke-white" />
              <span>{t("Linkfinder Suggestion")}</span>
            </div>
          </StyledCheckbox>
        </div>
      ),
    },
    {
      key: 2,
      label: (
        <div className="flex items-center gap-2">
          <StyledCheckbox
            darkMode={darkMode}
            onClick={(e) => e.stopPropagation()}
            className="text-14 font-normal text-content"
            checked={suggestionFilters.IS_TOPIC_RELEVANT}
            onChange={(e) => {
              handleSuggestionFilterChange("IS_TOPIC_RELEVANT");
            }}
          >
            <div className="flex gap-[2px] h-5 items-center whitespace-nowrap border border-blue-600 bg-blue-600 text-white! text-10 font-semibold px-1.5 rounded-full">
              <ArrowTrendingUpIcon className="h-[12px] w-[12px] stroke-white" />
              <span>{t("Topic Relevant")}</span>
            </div>
          </StyledCheckbox>
        </div>
      ),
    },
    {
      key: 3,
      label: (
        <div className="flex items-center gap-2">
          <StyledCheckbox
            darkMode={darkMode}
            onClick={(e) => e.stopPropagation()}
            className="text-14 font-normal text-content"
            checked={suggestionFilters.IS_COMPETITOR_LINK}
            onChange={(e) => {
              handleSuggestionFilterChange("IS_COMPETITOR_LINK");
            }}
          >
            <div className="flex gap-[2px] h-5 items-center whitespace-nowrap border border-green-600 bg-green-600 text-white! text-10 font-semibold px-1.5 rounded-full">
              <LinkIcon className="h-[12px] w-[12px] stroke-white" />
              <span>{t("Competitor Link")}</span>
            </div>
          </StyledCheckbox>
        </div>
      ),
    },
  ];

  const handleSort = (col: string) => {
    if (sorting.col !== col) {
      setSorting({ col: col, asc: false });
    } else if (sorting.col === col && !sorting.asc) {
      setSorting({ col: col, asc: true });
    } else if (sorting.col === col && sorting.asc) {
      setSorting({ col: "", asc: false });
    }
  };

  const handlePageChange = (page: number) => {
    pageRef.current = page;
    fetchProducts();
  };

  // Data fetching -------------------------
  const fetchProducts = async () => {
    const dataToSend = {
      page: pageRef.current,
      pageSize,
      searchId,
      categories,
      statFilters,
      priceRange,
      sortColumn: sorting.col,
      sortDirection: sorting.asc ? "ASC" : "DESC",
      suggestionFilters,
      explicitOnly: showExplicitOnly,
    };

    try {
      setLoading(true);
      const { data } = await Axios.post("/api/ai/get-products", dataToSend);
      setSearchData(data?.searchData || {});
      setProducts(data?.products || []);
      setProductsCount(data?.productsCount || 0);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };
  // ----------------------------------------

  const handleLoadPreset = (preset: IProductTablePreset) => {
    setShowPresetModal(false);
    message.success(`Preset ${preset.NAME} loaded successfully!`);

    let data = {
      page: 1,
      categories: preset.CATEGORY ?? categories,
      statFilters: statFilters.map((c) => ({
        ...c,
        ...(preset.STAT_FILTERS?.find((i) => i.key === c.key) ?? {}),
      })),
      sortColumn: preset?.SORT_COLUMN ?? sorting.col,
      sortDirection: preset?.SORT_ORDER,
    };

    setCategories(data.categories?.length ? data.categories : []);
    setStatFilters(data.statFilters);
    setSorting({
      col: data?.sortColumn,
      asc: data?.sortDirection === "ASC",
    });
    pageRef.current = 1;
  };

  const handleSuggestionFilterChange = (
    key: keyof typeof suggestionFilters
  ) => {
    setSuggestionFilters((prev) => {
      return { ...prev, [key]: !prev[key] };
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

  const handlePriceFilterChange = (type: "min" | "max") => (value: any) => {
    let range = { ...priceRange };
    range[type] = value === "" || Number.isNaN(+value) ? null : +value;

    if (range.min !== priceRange.min || range.max !== priceRange.max) {
      setPriceRange(range);
    }
  };

  const handleReset = () => {
    setStatFilters(getInitialStatFilters());
    setSuggestionFilters({
      COMPETITORS_LINK: [...SUGGESTION_FILTERS.COMPETITORS_LINK], // Deep copy the array
      IS_LINKFINDER_SUGGESTION: SUGGESTION_FILTERS.IS_LINKFINDER_SUGGESTION,
      IS_TOPIC_RELEVANT: SUGGESTION_FILTERS.IS_TOPIC_RELEVANT,
      IS_COMPETITOR_LINK: SUGGESTION_FILTERS.IS_COMPETITOR_LINK,
    });
    setCategories([]);
    setSorting({ col: "", asc: false });
    setPriceRange({ min: null, max: null });
    setShowStatFilters(false);
    setShowExplicitOnly(isExplicitSearch);
    pageRef.current = 1;
  };

  const handleExport = () => {
    if (!productsCount) return;
    downloadRecommendedProductsCSVNew(
      products,
      `recommended-products-[${searchData?.PROJECT}].csv`
    );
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
  console.log("searchId", searchId);

  useEffect(() => {
    pageRef.current = 1;
    if (searchId) {
      fetchProducts();
    }
  }, [searchId, showExplicitOnly, sorting]);

  return (
    <>
      {darkMode && <DropdownStyles />}
      <div className="mt-[32px] transition-common dark:text-white bg-white dark:bg-[#FFFFFF0D] border border-[#E5E7EB] dark:border-[#FFFFFF1A] rounded-[12px]">
        <div className="px-[32px]! py-[32px]! flex items-center justify-between">
          <div className="text-16 font-semibold text-content flex gap-3">
            <Show IF={loading}>
              <span>{t("Loading")}</span>
            </Show>
            <Show IF={!loading}>
              <div className="flex items-center gap-1">
                <span>
                  {productsCount} {t("Recommendations")}
                </span>
                <Popover
                  placement="bottom"
                  content={
                    <div className="w-[300px] text-12 leading-18 normal-case">
                      <div className="font-normal">
                        {t("LINKFINDER_RECOMMMENDATION_TOOLTIP")}
                      </div>
                    </div>
                  }
                >
                  <QuestionMarkCircleIcon
                    className="w-[16px] h-[16x] stroke-[#6B6B6C]"
                    strokeWidth={2.5}
                  />
                </Popover>
              </div>
            </Show>
          </div>
        </div>

        <div className="px-[32px]! flex items-center justify-between">
          <div className="flex gap-2">
            <Tooltip title={t("Apply filters")}>
              <Button
                iconPosition="end"
                className={clsx(
                  "group border h-[40px] min-w-[40px] text-14  dark:hover:!border-[#e1ff00]",
                  {
                    "border-[#3D50EA] dark:border-[#e1ff00]": showStatFilters,
                  }
                )}
                icon={
                  <FilterIcon
                    className={clsx(
                      "w-5 stroke-content group-hover:stroke-[#3D50EA] dark:group-hover:stroke-[#e1ff00]",
                      {
                        "!stroke-[#3D50EA] dark:!stroke-[#e1ff00]":
                          showStatFilters,
                      }
                    )}
                  />
                }
                onClick={() => setShowStatFilters(!showStatFilters)}
              />
            </Tooltip>

            <Tooltip title={t("Create or load preset")}>
              <Button
                iconPosition="end"
                className="group border h-[40px] min-w-[40px] text-14 hover:border-[#3D50EA] dark:hover:!border-[#e1ff00]"
                onClick={() => setShowPresetModal(true)}
                icon={
                  <SaveIcon className="stroke-content group-hover:stroke-[#3D50EA] dark:group-hover:stroke-[#e1ff00]" />
                }
              />
            </Tooltip>

            <Tooltip title={t("Reset all filters")}>
              <Button
                iconPosition="end"
                className="group border h-[40px] min-w-[40px] text-14 hover:border-[#3D50EA] dark:hover:!border-[#e1ff00]"
                onClick={handleReset}
                icon={
                  <ArrowUturnLeftIcon className="w-5 stroke-content group-hover:stroke-[#3D50EA] dark:group-hover:stroke-[#e1ff00]" />
                }
              />
            </Tooltip>

            <Tooltip title={t("Explicit Warning")}>
              <Button
                className={clsx(
                  "h-[40px]! hover:!border-[#3D50EA] dark:hover:!border-[#e1ff00] hover:!text-[#3D50EA] dark:hover:!text-[#e1ff00]",
                  {
                    "border-[#3D50EA] dark:border-[#e1ff00] text-[#3D50EA] dark:text-[#e1ff00]":
                      showExplicitOnly,
                  }
                )}
                size="small"
                onClick={() => {
                  setProducts([]);
                  setShowExplicitOnly(!showExplicitOnly);
                }}
              >
                {t("Explicit Products")}
              </Button>
            </Tooltip>
          </div>
          <div className="flex gap-2">
            <Link
              target="_blank"
              href={
                lang === "de"
                  ? "https://calendly.com/d/cpnv-wzq-ztc/personliches-beratungsgesprach"
                  : "https://calendly.com/d/cqkv-txq-9p9/personal-consultation"
              }
            >
              <Button
                style={{
                  transition: "width 0.5s ease-in forwards",
                }}
                className={clsx(
                  "group border h-[40px]! text-14 dark:hover:!border-[#e1ff00] dark:hover:!text-[#e1ff00]"
                )}
                icon={
                  <PhoneArrowUpRightIcon className="w-4 stroke-content group-hover:stroke-[#3D50EA] dark:group-hover:stroke-[#e1ff00]" />
                }
              >
                {t("Book a consultation")}
              </Button>
            </Link>

            <Button
              id="launch-chat"
              style={{
                transition: "width 0.5s ease-in forwards",
              }}
              className={clsx(
                "group border h-[40px]! text-14 dark:hover:!border-[#e1ff00] dark:hover:!text-[#e1ff00]"
              )}
              icon={
                <ChatBubbleLeftRightIcon className="w-4 stroke-content group-hover:stroke-[#3D50EA] dark:group-hover:stroke-[#e1ff00]" />
              }
            >
              {t("Start a Live Chat")}
            </Button>

            <Button
              className={clsx(
                "group border h-[40px]! w-[100px]! text-14 dark:hover:!border-[#e1ff00] dark:hover:!text-[#e1ff00]",
                { "opacity-60": !productsCount }
              )}
              onClick={handleExport}
              icon={
                <CloudDownloadIcon className="w-4 stroke-content group-hover:stroke-[#3D50EA] dark:group-hover:stroke-[#e1ff00]" />
              }
            >
              {t("Export")}
            </Button>
          </div>
        </div>

        <div className="px-[32px]! py-[16px]! pb-[32px]! flex items-center justify-between">
          <CustomCollapse
            ghost
            activeKey={showStatFilters + ""}
            style={{ width: "100%" }}
            items={[
              {
                key: "true",
                label: null, // Replaces header={false}
                showArrow: false, // Ensures no arrow is rendered
                children: (
                  <div className="px-[28px] py-[28px] rounded-[4px] border dark:border-[#FFFFFF1A] border-outline-2 w-full">
                    <div className="flex gap-2">
                      <Dropdown
                        menu={{ items: COMPETITORS_ITEMS }}
                        placement="bottomLeft"
                      >
                        <Button
                          variant="filled"
                          style={{ height: 40, width: 190 }}
                          size="small"
                          icon={<ChevronDownIcon className="w-[20px] " />}
                          iconPosition="end"
                          className={clsx(
                            "text-[#ccc] border-[#ccc] dark:text-[#ffffff40] dark:!bg-[#0C111D] dark:border-[#333741] hover:text-[#3D50EA] dark:hover:!border-[#e1ff00] dark:hover:!text-[#e1ff00] !justify-between !px-[10px]",
                            {
                              "border-[#3D50EA] dark:border-[#e1ff00] text-[#3D50EA] dark:!text-[#e1ff00]":
                                suggestionFilters.COMPETITORS_LINK.length > 0,
                            }
                          )}
                        >
                          {t("Competitor Links")}
                        </Button>
                      </Dropdown>

                      <Dropdown
                        menu={{ items: SUGGESTION_ITEMS }}
                        placement="bottomLeft"
                      >
                        <Button
                          variant="filled"
                          style={{ height: 40, width: 140 }}
                          size="small"
                          icon={<ChevronDownIcon className="w-[20px] " />}
                          iconPosition="end"
                          className={clsx(
                            "text-[#ccc] border-[#ccc] dark:text-[#ffffff40] dark:!bg-[#0C111D] dark:border-[#333741] hover:text-[#3D50EA] dark:hover:!border-[#e1ff00] dark:hover:!text-[#e1ff00] !justify-between !px-[10px]",
                            {
                              "border-[#3D50EA] dark:border-[#e1ff00] text-[#3D50EA] dark:!text-[#e1ff00]":
                                suggestionFilters.IS_LINKFINDER_SUGGESTION ||
                                suggestionFilters.IS_TOPIC_RELEVANT ||
                                suggestionFilters.IS_COMPETITOR_LINK,
                            }
                          )}
                        >
                          {t("Filters")}
                        </Button>
                      </Dropdown>

                      <StyledSelect
                        darkMode={darkMode}
                        isHighlighted={categories.length > 0}
                        allowClear
                        popupClassName={darkMode ? "linkfinder-dropdown-dark" : ""}
                        mode="multiple"
                        variant="filled"
                        placeholder={t("Categories")}
                        style={{ height: 40, width: 180 }}
                        options={Categories.map((c) => ({
                          value: c.CATEGORY,
                          label: t(formatCategoryTranslationKey(c.CATEGORY)),
                        }))}
                        suffixIcon={<ChevronDownIcon className="w-[20px]" />}
                        maxTagCount="responsive"
                        value={categories}
                        onChange={(value) => {
                          setCategories(value as string[]);
                        }}
                        filterOption={(input, option) =>
                          option?.label
                            .toLowerCase()
                            .includes(input.toLowerCase())
                        }
                        filterSort={(optionA, optionB) =>
                          (optionA?.label ?? "")
                            .toLowerCase()
                            .localeCompare((optionB?.label ?? "").toLowerCase())
                        }
                      />

                      {/* Price select starts */}
                      <Popover
                        placement="bottom"
                        arrow={false}
                        trigger={["click"]}
                        overlayStyle={{ border: "none" }}
                        content={
                          <div className="max-w-[240px]">
                            <JointInputPrice darkMode={darkMode}>
                              <InputNumber
                                min={0}
                                step={100}
                                placeholder={t("Min")}
                                type="number"
                                value={priceRange?.min}
                                onChange={(value) =>
                                  handlePriceFilterChange("min")(value)
                                }
                              />
                              <InputNumber
                                min={0}
                                step={100}
                                placeholder={t("Max")}
                                type="number"
                                value={priceRange?.max}
                                onChange={(value) =>
                                  handlePriceFilterChange("max")(value)
                                }
                              />
                            </JointInputPrice>
                          </div>
                        }
                      >
                        <Button
                          iconPosition="end"
                          icon={<ChevronDownIcon className="w-[20px]" />}
                          style={{ height: 40, minWidth: 140 }}
                          className={clsx(
                            "text-[#ccc] border-[#ccc] dark:text-[#ffffff40] dark:!bg-[#0C111D] dark:border-[#333741] hover:text-[#3D50EA] dark:hover:!border-[#e1ff00] dark:hover:!text-[#e1ff00] !justify-between !px-[10px]",
                            {
                              "border-[#3D50EA] dark:border-[#e1ff00] text-[#3D50EA] dark:!text-[#e1ff00]":
                                !!priceRange.min || !!priceRange.max,
                            }
                          )}
                        >
                          <div
                            className={clsx({
                              "border dark:border-[#333741] ps-[8px] pe-[4px] rounded-[4px] flex items-center gap-[5px]":
                                !!priceRange.min || !!priceRange.max,
                            })}
                          >
                            <div className="text-14 flex justify-between">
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
                                onClick={() =>
                                  setPriceRange({ min: null, max: null })
                                }
                              />
                            )}
                          </div>
                        </Button>
                      </Popover>
                      {/* Price select ends */}
                    </div>

                    <div className="mt-[28px] grid grid-cols-4 gap-x-[40px] gap-y-[30px]">
                      {StatFiltersConfigs.map((item, index) => (
                        <div key={index}>
                          <div className="pb-[10px]">
                            <div className="text-content text-12">
                              {t(item.translationKey)}
                            </div>
                          </div>

                          <JointInput darkMode={darkMode}>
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
                                const parsed = Number(
                                  cleaned.replace(",", ".")
                                );

                                if (cleaned === "" || isNaN(parsed)) {
                                  handleStatInputChange(index, "min")(null);
                                } else {
                                  handleStatInputChange(index, "min")(parsed);
                                }
                              }}
                            />

                            <Input
                              placeholder={t("Max")}
                              value={
                                statFilters[index]?.displayMaxVal ?? undefined
                              }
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
                                const parsed = Number(
                                  cleaned.replace(",", ".")
                                );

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
                    </div>

                    <div className="flex justify-end mt-[32px]">
                      <Button
                        variant="filled"
                        className={clsx(
                          "group border h-[40px] w-[130px] text-14 border-[#3D50EA] text-[#3D50EA] hover:!bg-[#3D50EA] dark:hover:!bg-[#e1ff00]  dark:!border-[#e1ff00] dark:!text-[#e1ff00] hover:!text-white dark:hover:!text-[#222]",
                          { "opacity-60": !productsCount }
                        )}
                        onClick={() => {
                          setShowStatFilters(false);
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

        <LinkFinderProductsTable
          data={searchData!}
          showExplicitOnly={showExplicitOnly}
          products={products}
          loading={loading}
          sorting={sorting}
          onSort={(col) => handleSort(col)}
        />

        <Show IF={!!products.length}>
          <div className="px-6 pt-6 pb-2 flex justify-between items-center text-content">
            <span>
              {productsCount < pageSize ? productsCount : pageSize} of{" "}
              {formatCommas(productsCount)}
            </span>
            <div className="flex justify-end items-center">
              <StyledPagination
                current={pageRef.current}
                total={productsCount}
                pageSize={pageSize}
                onChange={(page) => handlePageChange(page)}
                darkMode={darkMode}
                showSizeChanger={false}
              />
            </div>
          </div>
        </Show>
      </div>

      <LinkfinderPresetModal
        open={showPresetModal}
        data={{
          filters: {
            CATEGORY: categories,
          },
          statFilters,
          sortColumn: sorting.col,
          sortOrder: sorting.asc ? "ASC" : "DESC",
        }}
        onCancel={() => setShowPresetModal(false)}
        onLoad={handleLoadPreset}
      />
    </>
  );
};

export default AiResultTableView;

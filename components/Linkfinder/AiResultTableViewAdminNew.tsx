"use client";
import { useLocale, useTranslations } from "next-intl";
import React, { useEffect, useRef, useState } from "react";
import {
  CloudDownloadIcon,
  FilterIcon,
  LinkIcon,
  QuestionMarkCircleIcon,
} from "../Icons";
import Button from "../Customized/Button";
import Axios from "@/utils/axios";
import clsx from "clsx";
import {
  downloadRecommendedProductsCSV,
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
import styled from "styled-components";
import {
  Checkbox,
  Collapse,
  Dropdown,
  InputNumber,
  MenuProps,
  Pagination,
  Popover,
  Space,
  Tooltip,
} from "antd";
import { IStateRange } from "@/types/filter";
import { Link } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import { useShared } from "@/context/SharedContext";
import Select from "../Customized/Select";
import Categories from "@/data/categories";
import { TCompetitor, TSearchData } from "@/types/search";
import Show from "../Others/Show";
import LinkFinderProductsTableAdminNew from "../Tables/LinkFinderProductsTableAdminNew";

type TSuggestionFilters = {
  COMPETITORS_LINK: string[];
  IS_LINKFINDER_SUGGESTION: boolean;
  IS_TOPIC_RELEVANT: boolean;
  IS_COMPETITOR_LINK: boolean;
};

const CustomCollapse = styled(Collapse)`
  & .ant-collapse-header {
    display: none !important;
  }
  & .ant-collapse-content-box {
    padding: 0 !important;
  }
`;

const JointInput = styled(Space)<{ darkMode: boolean }>`
  & .ant-input-number {
    width: 100%;
    height: 40px;
    padding: 12px;
    display: flex;
    justify-content: center;
    align-items: center;
    background: ${({ darkMode }) => (darkMode ? "#0c111d" : "#fff")};
    border-color: ${({ darkMode }) => (darkMode ? "#383c46" : "#ccc")};
  }

  & .ant-input-number-focused {
    border-color: ${({ darkMode }) =>
      darkMode ? "#e1ff01" : "#3D50EA"} !important;
  }

  & input {
    text-align: center !important;
    font-size: 12px !important;
    color: ${({ darkMode }) => (darkMode ? "#ffffff" : "#000000")};
    background-color: transparent; // Optional if input inherits from parent
  }

  .ant-input-number-handler-wrap {
    .ant-input-number-handler {
      &:hover {
        .ant-input-number-handler-up-inner,
        .ant-input-number-handler-down-inner {
          color: ${({ darkMode }) =>
            darkMode ? "#e1ff01" : "#3D50EA"} !important;
        }
      }
    }
  }
`;

const StyledCheckbox = styled(Checkbox)<{ darkMode: boolean }>`
  .ant-checkbox-inner {
    border-color: ${({ darkMode }) =>
      darkMode ? "#383c46" : "#ccc"} !important;
    background-color: ${({ darkMode }) =>
      darkMode ? "#1f2937" : "#fff"} !important;
  }

  .ant-checkbox-inner:after {
    border-color: ${({ darkMode }) => (darkMode ? "#222222" : "#fff")};
  }

  .ant-checkbox-checked .ant-checkbox-inner {
    border-color: ${({ darkMode }) =>
      darkMode ? "#E1FF01" : "#3D50EA"} !important;
    background-color: ${({ darkMode }) =>
      darkMode ? "#E1FF01" : "#3D50EA"} !important;
  }
`;

const StyledSelect = styled(Select)<{
  isHighlighted?: boolean;
  darkMode?: boolean;
}>`
  & .ant-select-selector {
    border-color: ${({ darkMode }) =>
      darkMode ? "#333741" : "#ccc"} !important;
    background: ${({ darkMode }) => (darkMode ? "#0c111d" : "#fff")} !important;
    height: 40px !important;
    padding: 0 4px;
  }

  & .ant-select-selector:hover {
    border-color: ${({ darkMode }) =>
      darkMode ? "#e1ff00" : "#3D50EA"} !important;
  }

  .ant-select-selection-item {
    background: transparent !important;
    border-color: ${({ darkMode }) =>
      darkMode ? "#333741" : "#ccc"} !important;
  }

  input {
    box-shadow: none !important;
    font-size: 12px;
  }

  &:hover .ant-select-selection-placeholder {
    color: ${({ darkMode }) => (darkMode ? "#e1ff00" : "#3D50EA")} !important;
  }

  &:hover .ant-select-arrow {
    color: ${({ darkMode }) => (darkMode ? "#e1ff00" : "#3D50EA")} !important;
  }

  ${({ isHighlighted, darkMode }) =>
    isHighlighted &&
    `
    .ant-select-selector {
        border-color: ${darkMode ? "#e1ff00" : "#3D50EA"} !important;
    }
    .ant-select-selection-placeholder {
      color: ${darkMode ? "#e1ff00" : "#3D50EA"} !important;
    }
    .ant-select-arrow {
        color: ${darkMode ? "#e1ff00" : "#3D50EA"} !important;
    }
  `}
`;

export const StyledPagination = styled(Pagination)<{ darkMode?: boolean }>`
  .ant-pagination-item,
  .ant-pagination-prev,
  .ant-pagination-next {
    border: ${({ darkMode }) =>
      darkMode ? "1px solid #FFFFFF1A" : "1px solid #d9d9d9"};
    background-color: ${({ darkMode }) => (darkMode ? "#181d29" : "inherit")};
  }

  .ant-pagination-item a {
    color: ${({ darkMode }) => (darkMode ? "#ffffffd9" : "inherit")};
  }

  .ant-pagination-item-active {
    background-color: ${({ darkMode }) => (darkMode ? "#181d29" : "inherit")};
    border-color: ${({ darkMode }) => (darkMode ? "#ffffffd9" : "#1677ff")};
    color: ${({ darkMode }) => (darkMode ? "#ffffffd9" : "#1677ff")};
  }

  .ant-pagination-item-active:hover {
    border-color: ${({ darkMode }) => (darkMode ? "#ffffffd9" : "#1677ff")};
    color: ${({ darkMode }) => (darkMode ? "#ffffffd9" : "#1677ff")};
  }

  .ant-pagination-item-active a {
    color: ${({ darkMode }) => (darkMode ? "#ffffffd9" : "#1677ff")};
  }
  .ant-pagination-item-active:hover a {
    color: ${({ darkMode }) => (darkMode ? "#ffffffd9" : "#1677ff")};
  }
`;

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

const STATE_FILTERS = [
  { key: "DR", min: null, max: null },
  { key: "DA", min: null, max: null },
  { key: "SI", min: null, max: null },
  { key: "RD", min: null, max: null },
  { key: "TRAFFIC", min: null, max: null },
  { key: "LD", min: null, max: null },
  { key: "SS", min: null, max: null },
  { key: "RL_RATIO", min: null, max: null },
];

const SUGGESTION_FILTERS: TSuggestionFilters = {
  COMPETITORS_LINK: [],
  IS_LINKFINDER_SUGGESTION: false,
  IS_TOPIC_RELEVANT: false,
  IS_COMPETITOR_LINK: false,
};

type AiResultTableViewProps = {
  isExplicitSearch: boolean;
  competitors: TCompetitor[];
};

const AiResultTableViewAdminNew = ({
  isExplicitSearch,
  competitors,
}: AiResultTableViewProps) => {
  const t = useTranslations("global");
  const lang = useLocale();
  const { darkMode } = useShared();
  const searchParams = useSearchParams();
  const searchId = searchParams.get("searchId");

  const [loading, setLoading] = useState(false);
  const [searchData, setSearchData] = useState<TSearchData | null>(null);
  const [products, setProducts] = useState([]);
  const [productsCount, setProductsCount] = useState(0);
  const [showStatFilters, setShowStatFilters] = useState(false);

  const [showExplicitOnly, setShowExplicitOnly] = useState(isExplicitSearch);
  const [sorting, setSorting] = useState({ col: "", asc: false });

  const [suggestionFilters, setSuggestionFilters] = useState({
    ...SUGGESTION_FILTERS,
  });

  const [statFilters, setStatFilters] = useState<IStateRange[]>([
    ...STATE_FILTERS,
  ]);

  const [categories, setCategories] = useState<string[]>([]);

  // pagination
  const pageSize = 20;
  const pageRef = useRef(1);

  const COMPETITORS_ITEMS: MenuProps["items"] =
    competitors.map((item, i) => {
      const isChecked = suggestionFilters.COMPETITORS_LINK.includes(
        item.DOMAIN,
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
                        (domain) => domain !== item.DOMAIN,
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
              className="flex gap-[2px] h-5 items-center whitespace-nowrap border border-orange-500 bg-orange-500 text-white text-10 font-semibold px-1.5 rounded-full"
            >
              <LightBulbIcon className="h-[12px] w-[12px] stroke-white" />
              <span>Linkfinder Suggestion</span>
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
            <div className="flex gap-[2px] h-5 items-center whitespace-nowrap border border-blue-600 bg-blue-600 text-white text-10 font-semibold px-1.5 rounded-full">
              <ArrowTrendingUpIcon className="h-[12px] w-[12px] stroke-white" />
              <span>Topic Relevant</span>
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
            <div className="flex gap-[2px] h-5 items-center whitespace-nowrap border border-green-600 bg-green-600 text-white text-10 font-semibold px-1.5 rounded-full">
              <LinkIcon className="h-[12px] w-[12px] stroke-white" />
              <span>Competitor Link</span>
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
      sortColumn: sorting.col,
      sortDirection: sorting.asc ? "ASC" : "DESC",
      suggestionFilters,
      explicitOnly: showExplicitOnly,
    };

    try {
      setLoading(true);
      const { data } = await Axios.post(
        "/api/admin/linkfinder-new/get-products",
        dataToSend,
      );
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

  const handleSuggestionFilterChange = (
    key: keyof typeof suggestionFilters,
  ) => {
    setSuggestionFilters((prev) => {
      return { ...prev, [key]: !prev[key] };
    });
  };

  const handleStatInputChange =
    (index: number, type: "min" | "max") => (value: any) => {
      if (+value === statFilters[index][type] || (value !== "" && isNaN(value)))
        return;
      if (
        ((type === "min" && value > StatFiltersConfigs[index].max) ||
          (type === "max" && value < StatFiltersConfigs[index].min)) &&
        value !== ""
      )
        return;

      setStatFilters((curr) => {
        const updated = curr.map((item, idx) =>
          idx === index
            ? { ...item, [type]: value !== "" ? Number(value) : null }
            : item,
        );
        return updated;
      });
    };

  const handleReset = () => {
    setStatFilters(STATE_FILTERS.map((item) => ({ ...item })));
    setSuggestionFilters({
      COMPETITORS_LINK: [...SUGGESTION_FILTERS.COMPETITORS_LINK], // Deep copy the array
      IS_LINKFINDER_SUGGESTION: SUGGESTION_FILTERS.IS_LINKFINDER_SUGGESTION,
      IS_TOPIC_RELEVANT: SUGGESTION_FILTERS.IS_TOPIC_RELEVANT,
      IS_COMPETITOR_LINK: SUGGESTION_FILTERS.IS_COMPETITOR_LINK,
    });
    setCategories([]);
    setSorting({ col: "", asc: false });
    setShowStatFilters(false);
    setShowExplicitOnly(isExplicitSearch);
    pageRef.current = 1;
  };

  const handleExport = () => {
    if (!productsCount) return;
    downloadRecommendedProductsCSV(
      products,
      `recommended-products-[${searchData?.PROJECT}].csv`,
    );
  };

  useEffect(() => {
    pageRef.current = 1;
    if (searchId) {
      fetchProducts();
    }
  }, [searchId, showExplicitOnly, sorting]);

  return (
    <>
      <div className="mt-[32px] transition-common bg-white dark:bg-[#FFFFFF0D] border border-[#E5E7EB] dark:border-[#FFFFFF1A] rounded-[12px]">
        <div className="px-[32px] py-[32px] flex items-center justify-between">
          <div className="text-16 font-semibold text-content flex gap-3">
            <Show IF={loading}>
              <span>{t("Loading...")}</span>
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

        <div className="px-[32px] flex items-center justify-between">
          <div className="flex gap-2">
            <Tooltip title={t("Apply filters")}>
              <Button
                iconPosition="end"
                className={clsx(
                  "group border h-[40px] min-w-[40px] text-14  dark:hover:!border-[#e1ff00]",
                  {
                    "border-[#3D50EA] dark:border-[#e1ff00]": showStatFilters,
                  },
                )}
                icon={
                  <FilterIcon
                    className={clsx(
                      "w-5 stroke-content group-hover:stroke-[#3D50EA] dark:group-hover:stroke-[#e1ff00]",
                      {
                        "!stroke-[#3D50EA] dark:!stroke-[#e1ff00]":
                          showStatFilters,
                      },
                    )}
                  />
                }
                onClick={() => setShowStatFilters(!showStatFilters)}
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

            <Tooltip
              title={t(
                "If your search contains explcit keywords/domain. You must buy the products which accept these topics!",
              )}
            >
              <Button
                className={clsx(
                  "h-[40px] hover:!border-[#3D50EA] dark:hover:!border-[#e1ff00] hover:!text-[#3D50EA] dark:hover:!text-[#e1ff00]",
                  {
                    "border-[#3D50EA] dark:border-[#e1ff00] text-[#3D50EA] dark:text-[#e1ff00]":
                      showExplicitOnly,
                  },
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
            <Button
              className={clsx(
                "group border h-[40px] w-[100px] text-14 dark:hover:!border-[#e1ff00] dark:hover:!text-[#e1ff00]",
                { "opacity-60": !productsCount },
              )}
              onClick={handleExport}
              icon={
                <CloudDownloadIcon className="w-4 stroke-content group-hover:stroke-[#3D50EA] dark:group-hover:stroke-[#e1ff00]" />
              }
            >
              Export
            </Button>
          </div>
        </div>

        <div className="px-[32px] py-[16px] pb-[32px] flex items-center justify-between">
          <CustomCollapse
            ghost
            activeKey={showStatFilters + ""}
            style={{ width: "100%" }}
          >
            <Collapse.Panel key="true" header={false}>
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
                        },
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
                        },
                      )}
                    >
                      {t("Filters")}
                    </Button>
                  </Dropdown>

                  <StyledSelect
                    darkMode={darkMode}
                    isHighlighted={categories.length > 0}
                    allowClear
                    mode="multiple"
                    variant="filled"
                    placeholder={t("Categories")}
                    style={{ height: 40, width: 180 }}
                    options={Categories.map((c) => ({
                      value: c.CATEGORY,
                      label: t(c.CATEGORY),
                    }))}
                    suffixIcon={<ChevronDownIcon className="w-[20px]" />}
                    maxTagCount="responsive"
                    value={categories}
                    onChange={(value) => {
                      setCategories(value as string[]);
                    }}
                    filterOption={(input, option) =>
                      option?.label.toLowerCase().includes(input.toLowerCase())
                    }
                    filterSort={(optionA, optionB) =>
                      (optionA?.label ?? "")
                        .toLowerCase()
                        .localeCompare((optionB?.label ?? "").toLowerCase())
                    }
                  />
                </div>

                <div className="mt-[28px] grid grid-cols-4 gap-x-[40px] gap-y-[30px]">
                  {StatFiltersConfigs.map((item, index) => (
                    <div key={index}>
                      <div className="pb-[10px]">
                        <div className="text-content text-12 text-[#475467]">
                          {t(item.label)}
                        </div>
                      </div>

                      <JointInput darkMode={darkMode}>
                        <InputNumber
                          min={0}
                          max={item.max - 1}
                          step={item.step}
                          placeholder={t("Min")}
                          value={statFilters[index]?.min}
                          onChange={(value) =>
                            handleStatInputChange(index, "min")(value)
                          }
                        />
                        <InputNumber
                          min={1}
                          max={item.max}
                          step={item.step}
                          placeholder={t("Max")}
                          value={statFilters[index]?.max}
                          onChange={(value) =>
                            handleStatInputChange(index, "max")(value)
                          }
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
                      { "opacity-60": !productsCount },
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
            </Collapse.Panel>
          </CustomCollapse>
        </div>

        <LinkFinderProductsTableAdminNew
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
    </>
  );
};

export default AiResultTableViewAdminNew;

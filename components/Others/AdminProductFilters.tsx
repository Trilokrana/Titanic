import {
  AIconRounded,
  FilterIcon,
  HeartAddIcon,
  StarIconRounded,
  TrashIcon,
} from "@/components/Icons";
import { IFilter, IFilterOpts, IPriceRange } from "@/types/filter";
import { getCategories, getTlds } from "@/utils/apis";
import { filterize, resetFilter } from "@/utils/functions";
import { InputNumber, Popover, Slider } from "antd";
import clsx from "clsx";
import useTranslation from "next-translate/useTranslation";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import FilterDropdown from "../Customized/FilterDropdown";
import SearchInput from "../Customized/SearchInput";
import { HeartAddButton, TrashButton } from "./CustomHovers";
import Button from "../Customized/Button";

type IStateRange = {
  key: string;
  min: number;
  max: number;
};

const StatFilters = [
  { key: "DR", min: 0, max: 100 },
  { key: "DA", min: 0, max: 100 },
  { key: "SI", min: 0, max: 300 },
  { key: "TF", min: 0, max: 100 },
  { key: "TRAFFIC", min: 0, max: 100000000 },
  { key: "RD", min: 0, max: 500000 },
];

interface AdminProductFiltersProps {
  filtersApplied: boolean;
  onSearch: (val: string) => void;
  onFiltersChange: (filters: IFilter[]) => void;
  onStatFavorites: (filters: IStateRange[]) => void;
  onPriceFilter: (range: IPriceRange) => void;
  onShowFavorites: (showFavs: boolean) => void;
  onReset: () => void;
  onToggleShowLowTrafficProducts: () => void;
}

export default function AdminProductFilters({
  filtersApplied,
  onSearch,
  onPriceFilter,
  onFiltersChange,
  onShowFavorites,
  onStatFavorites,
  onReset,
  onToggleShowLowTrafficProducts,
}: AdminProductFiltersProps) {
  const { t } = useTranslation("global");
  const router = useRouter();

  const [filtersLoading, setFiltersLoading] = useState(true);

  const [searchVal, setSearchVal] = useState("");
  const [tldFilters, setTldFilters] = useState<IFilterOpts[]>([]);
  const [linkTypeFilters, setLinkTypeFilters] = useState<IFilterOpts[]>([]);
  const [categoryFilters, setCategoryFilters] = useState<IFilterOpts[]>([]);
  const [statFilters, setStatFilters] = useState<IStateRange[]>([
    ...StatFilters,
  ]);
  const [minPrice, setMinPrice] = useState<number | null>(null);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [showFavorites, setShowFavorites] = useState(false);

  const [showStatFilters, setShowStatFilters] = useState(false);

  const [showLowTrafficProducts, setShowLowTrafficProducts] = useState(false);

  const toggleShowLowTrafficProducts = () => {
    setShowLowTrafficProducts(!showLowTrafficProducts);
    onToggleShowLowTrafficProducts();
  };

  const toggleShowFavorites = () => setShowFavorites(!showFavorites);

  const toggleShowStatFilters = () => setShowStatFilters(!showStatFilters);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSearch(e.target.value);
    setSearchVal(e.target.value);
  };

  const handleReset = () => {
    resetFilter(setTldFilters);
    resetFilter(setLinkTypeFilters);
    resetFilter(setCategoryFilters);
    setMinPrice(null);
    setMaxPrice(null);
    setSearchVal("");
    setShowStatFilters(false);
    setShowFavorites(false);
    onReset();
    setStatFilters([
      { key: "DR", min: 0, max: 100 },
      { key: "DA", min: 0, max: 100 },
      { key: "SI", min: 0, max: 300 },
      { key: "TF", min: 0, max: 100 },
      { key: "TRAFFIC", min: 0, max: 100000000 },
      { key: "RD", min: 0, max: 500000 },
    ]);
  };

  const handleStatInputChange =
    (index: number, type: "min" | "max") => (e: any) => {
      if (type === "min" && +e.target.value > statFilters[index].max) return;
      if (type === "max" && +e.target.value < statFilters[index].min) return;

      setStatFilters((curr) => {
        curr[index][type] = e.target.value;
        return [...curr];
      });

      setTimeout(() => {
        handleStatAfterChange();
      }, 1500);
    };

  const handleStatSliderChange =
    (index: number) =>
    ([min, max]: any) => {
      setStatFilters((curr) => {
        curr[index].min = min;
        curr[index].max = max;
        return [...curr];
      });
    };

  const handleStatAfterChange = () => {
    onStatFavorites(statFilters);
  };

  const getFilters: () => any[] = () =>
    // Ignore TypeScript errors since the type of the state arrays is unknown
    // @ts-ignore
    [
      // Define an array of filter objects with the column name and the state array
      { col: "CATEGORY", state: categoryFilters },
      { col: "TLD", state: tldFilters },
      { col: "LINK_TYPE", state: linkTypeFilters },
      // Ignore TypeScript errors since the type of the state arrays is unknown
      // @ts-ignore
    ].reduce((result, { col, state }) => {
      // Filter the state array to get only the items that are checked
      const checkedArr = state.filter(({ checked }) => checked);
      // If there are checked items, add them to the result array
      return checkedArr.length
        ? [
            ...result,
            {
              col,
              search: checkedArr.map(({ value }) => `'${value}'`).join(" | "),
            },
          ]
        : // If there are no checked items, return the original result array
          result;
    }, []);

  const fetchFilters = async () => {
    // Get TLDs from API and set TLD filter options
    const tldsRes = await getTlds();
    if (tldsRes) {
      const tldFilters = filterize(tldsRes, "TLD");
      setTldFilters(tldFilters);
    }

    // Get categories from API and set category filter options
    const categoriesRes = await getCategories();
    if (categoriesRes) {
      const categoryFilters = filterize(categoriesRes, "CATEGORY_NAME");
      console.log(categoryFilters);
      setCategoryFilters(categoryFilters);
    }

    setLinkTypeFilters([
      {
        value: "DOFOLLOW",
        checked: false,
      },
      {
        value: "NOFOLLOW",
        checked: false,
      },
    ]);

    // Set filters loading to false
    setFiltersLoading(false);
  };

  useEffect(() => {
    let { search }: any = router.query;

    if (!!search) {
      onSearch(search);
      setSearchVal(search);
      // router.replace(router.pathname);
    }
  }, [router.query]);

  useEffect(() => {
    if (!filtersLoading) {
      onFiltersChange(getFilters());
    }
  }, [tldFilters, categoryFilters, linkTypeFilters]);

  useEffect(() => {
    onShowFavorites(showFavorites);
  }, [showFavorites]);

  useEffect(() => {
    if (filtersLoading) {
      fetchFilters();
    }
  }, []);

  return (
    <div>
      <div className="text-[#6b7280] font-medium px-6 pb-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <SearchInput
            placeholder={t("Search")}
            value={searchVal}
            onChange={handleSearchChange}
          />

          {/* <FilterDropdown
          label="Language"
          options={categoryFilters}
          onOptionsChange={setCategoryFilters}
        /> */}

          <FilterDropdown
            label={t("Category")}
            options={categoryFilters}
            onOptionsChange={setCategoryFilters}
            enableTranslate={false}
          />

          <FilterDropdown
            label="Domain"
            options={tldFilters}
            onOptionsChange={setTldFilters}
            enableTranslate={false}
          />

          <FilterDropdown
            label="Type"
            options={linkTypeFilters}
            onOptionsChange={setLinkTypeFilters}
            enableTranslate={false}
          />

          <Popover
            content={
              <div style={{ width: 200 }}>
                <label className="block text-sm mb-2">Min Price</label>
                <InputNumber
                  style={{ width: "100%" }}
                  min={0}
                  value={minPrice}
                  onChange={setMinPrice}
                  placeholder="Enter min price"
                  size="large"
                />
                <label className="block text-sm mt-2 mb-2">Max Price</label>
                <InputNumber
                  style={{ width: "100%" }}
                  min={0}
                  value={maxPrice}
                  onChange={setMaxPrice}
                  placeholder="Enter max price"
                  size="large"
                />
                <Button
                  type="primary"
                  block
                  onClick={() => {
                    if (minPrice !== null && maxPrice !== null) {
                      onPriceFilter({ min: minPrice, max: maxPrice });
                    }
                  }}
                  className="mt-3"
                >
                  Apply Filter
                </Button>
              </div>
            }
            title=""
            placement="bottom"
          >
            <button
              className={clsx(
                "h-[40px] w-[80px] border rounded-md flex justify-center items-center text-content font-normal text-[14px]",
                {
                  "border-blue-500": minPrice || maxPrice,
                }
              )}
            >
              Price
            </button>
          </Popover>

          <button
            onClick={toggleShowLowTrafficProducts}
            className={clsx(
              "h-[40px] w-[120px] border rounded-md flex justify-center items-center text-content font-normal text-[14px]",
              {
                "bg-secondary font-semibold": showLowTrafficProducts,
              }
            )}
          >
            Low Traffic
          </button>
        </div>

        <div className="flex items-center justify-end gap-3">
          <HeartAddButton
            className="rounded-md h-[40px] w-[40px] flex justify-center items-center text-content text-16 font-medium bg-secondary"
            onClick={toggleShowFavorites}
          >
            <HeartAddIcon
              stroke={showFavorites ? "#4BC34B" : "#475467"}
              className="h-[22px] w-[22px] min-w-[22px] text-content"
            />
          </HeartAddButton>

          <button
            onClick={toggleShowStatFilters}
            className="h-[40px] w-[40px] rounded-md flex justify-center items-center text-content text-16 font-medium bg-secondary hover:bg-[#DDF]"
          >
            <FilterIcon className="h-[22px] w-[22px]" />
          </button>

          <TrashButton
            onClick={handleReset}
            className="h-[40px] w-[40px] rounded-md flex justify-center items-center text-content text-16 font-medium bg-secondary hover:text-[#C34B4B]"
          >
            <TrashIcon className="h-[22px] w-[22px] min-w-[22px]" />
          </TrashButton>
        </div>
      </div>

      <div
        className={clsx("px-6 pb-6 overflow-hidden transition-all", {
          "h-[400px]": showStatFilters,
          "h-0 max-h-0 p-[0px!important]": !showStatFilters,
        })}
      >
        <div className="grid grid-cols-3 gap-x-14 gap-y-6 p-8 pb-6 bg-secondary rounded-lg">
          {[
            {
              key: "DR",
              label: "Domain Rating",
              icon: <AIconRounded />,
              min: 0,
              max: 100,
              step: 5,
            },
            {
              key: "DA",
              label: "Domain Authority",
              icon: <StarIconRounded />,
              min: 0,
              max: 100,
              step: 5,
            },
            {
              key: "SI",
              label: t("Visibility index"),
              icon: <StarIconRounded />,
              min: 0,
              max: 300,
              step: 1,
            },
            {
              key: "TF",
              label: "Trust Flow",
              icon: <StarIconRounded />,
              min: 0,
              max: 100,
              step: 5,
            },
            {
              key: "TRAFFIC",
              label: "Traffic",
              icon: <AIconRounded />,
              min: 0,
              max: 100000000,
              step: 100000,
            },
            {
              key: "RD",
              label: "Referring Domains",
              icon: <StarIconRounded />,
              min: 0,
              max: 500000,
              step: 1000,
            },
          ].map((item, index) => (
            <div key={index}>
              <div className="flex items-center gap-3 pb-5">
                <span>{item.icon}</span>
                <div className="text-content text-14 font-medium">
                  {item.label}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pb-3">
                <input
                  type="text"
                  value={statFilters[index]?.min}
                  onChange={handleStatInputChange(index, "min")}
                  className="text-content text-14 border-none rounded shadow-[0px_1px_2px_0px_#EDEBF0]"
                />
                <input
                  type="text"
                  value={statFilters[index]?.max}
                  onChange={handleStatInputChange(index, "max")}
                  className="text-content text-14 border-none rounded shadow-[0px_1px_2px_0px_#EDEBF0]"
                />
              </div>
              <Slider
                range
                max={item.max}
                min={0}
                step={item.step}
                value={[statFilters[index]?.min, statFilters[index]?.max]}
                onChange={handleStatSliderChange(index)}
                onAfterChange={handleStatAfterChange}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

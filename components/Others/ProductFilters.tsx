import {
  FilterIcon,
  HeartAddIcon,
  SearchIcon,
  TrashIcon,
} from "@/components/Icons";
import Categories from "@/data/categories";
import { CountriesFilters } from "@/data/countries";
import { LanguagesFilter } from "@/data/languages";
import Tlds from "@/data/tlds";
import { IFilter, IFilterOpts, IPriceRange } from "@/types/filter";
import { resetFilter } from "@/utils/functions";
import { Collapse, InputNumber, Space } from "antd";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import styled from "styled-components";
import Button from "../Customized/Button";
import FilterDropdown from "../Customized/FilterDropdown";
import Input from "../Customized/Input";
import MultilLevelFilterDropdown from "../Customized/MultilLevelFilterDropdown";
import PriceFilterDropdown from "../Customized/PriceFilterDropdown";
import { HeartAddButton, TrashButton } from "./CustomHovers";

type IStateRange = {
  key: string;
  min: number;
  max: number;
};

const CustomCollapse = styled(Collapse)`
  & .ant-collapse-header {
    display: none !important;
  }
  & .ant-collapse-content-box {
    padding: 0 !important;
  }
`;

const JointInput = styled(Space.Compact)`
  & .ant-input-number {
    width: 100%;
    height: 40px;
    padding: 12px;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  & input {
    text-align: center !important;
  }
`;

const StatFilters = [
  { key: "DR", min: 0, max: 100 },
  { key: "DA", min: 0, max: 100 },
  { key: "SI", min: 0, max: 200 },
  { key: "RD", min: 0, max: 1000000 },
  { key: "TRAFFIC", min: 0, max: 300000000 },
  { key: "LD", min: 0, max: 7000000 },
];

interface ProductFiltersProps {
  search: string;
  onSearch: (val: string) => void;
  onCategoriesChange: (val: string[]) => void;
  onFiltersChange: (filters: IFilter[]) => void;
  onStatFavorites: (filters: IStateRange[]) => void;
  onPriceFilter: (range: IPriceRange) => void;
  onShowFavorites: (showFavs: boolean) => void;
  onReset: () => void;
}

export default function ProductFilters({
  search,
  onSearch,
  onPriceFilter,
  onCategoriesChange,
  onFiltersChange,
  onShowFavorites,
  onStatFavorites,
  onReset,
}: ProductFiltersProps) {
  const t = useTranslations("global");
  const router = useRouter();
  const searchParams = useSearchParams();

  const [filtersLoading, setFiltersLoading] = useState(true);

  const [searchVal, setSearchVal] = useState("");
  const [tldFilters, setTldFilters] = useState<IFilterOpts[]>([]);
  const [langFilters, setLangFilters] = useState<IFilterOpts[]>([]);
  const [countryFilters, setCountryFilters] = useState<IFilterOpts[]>([]);
  const [categoryFilters, setCategoryFilters] = useState<IFilterOpts[]>([]);
  const [priceFilters, setPriceFilters] = useState<{
    min: number;
    max: number;
  }>({ min: 0, max: 99999 });
  const [statFilters, setStatFilters] = useState<IStateRange[]>([
    ...StatFilters,
  ]);
  const [showFavorites, setShowFavorites] = useState(false);

  const [showStatFilters, setShowStatFilters] = useState(false);

  const toggleShowFavorites = () => setShowFavorites(!showFavorites);

  const toggleShowStatFilters = () => setShowStatFilters(!showStatFilters);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSearch(e.target.value);
    setSearchVal(e.target.value);
  };

  const handleReset = () => {
    resetFilter(setTldFilters);
    resetFilter(setLangFilters);
    resetFilter(setCountryFilters);
    resetFilter(setCategoryFilters);
    setPriceFilters({ min: 0, max: 99999 });
    setSearchVal("");
    setShowStatFilters(false);
    setShowFavorites(false);
    onReset();
    setStatFilters([
      { key: "DR", min: 0, max: 100 },
      { key: "DA", min: 0, max: 100 },
      { key: "SI", min: 0, max: 200 },
      { key: "RD", min: 0, max: 1000000 },
      { key: "TRAFFIC", min: 0, max: 300000000 },
      { key: "LD", min: 0, max: 7000000 },
    ]);
  };

  const handleStatInputChange =
    (index: number, type: "min" | "max") => (value: any) => {
      if (type === "min" && value > statFilters[index].max) return;
      if (type === "max" && value < statFilters[index].min) return;

      setStatFilters((curr) => {
        curr[index][type] = Number(value);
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
      { col: "TLD", state: tldFilters },
      { col: "LANGUAGE", state: langFilters },
      { col: "COUNTRY", state: countryFilters },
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
    let jsonString = sessionStorage.getItem("product_filters") ?? "";

    let data;

    if (jsonString?.length) {
      data = JSON.parse(jsonString);
    }

    if (data?.tldFilters?.length) {
      setTldFilters(data.tldFilters);
    } else {
      const tldFilters = [
        ...Tlds.map((i: any) => ({ value: i, checked: false })),
      ];
      setTldFilters(tldFilters);
    }

    if (data?.langFilters?.length) {
      setLangFilters(data.langFilters);
    } else {
      const langFilters = [
        ...LanguagesFilter.map((i: any) => ({ value: i, checked: false })),
      ];
      setLangFilters(langFilters);
    }

    if (data?.countryFilters?.length) {
      setCountryFilters(data.countryFilters);
    } else {
      const countryFilters = [
        ...CountriesFilters.map((i: any) => ({ value: i, checked: false })),
      ];
      setCountryFilters(countryFilters);
    }

    if (data?.categoryFilters?.length) {
      setCategoryFilters(data.categoryFilters);
    } else {
      const categoryFilters = [
        ...Categories.map((i) => ({ value: i.CATEGORY, checked: false })),
      ];
      setCategoryFilters(categoryFilters);
    }

    if (data?.priceFilters !== undefined) {
      setPriceFilters(data.priceFilters);
    }
    if (data?.showFavorites !== undefined) {
      setShowFavorites(data.showFavorites);
    }

    // Get TLDs from API and set TLD filter options

    // Set filters loading to false
    setFiltersLoading(false);
  };

  useEffect(() => {
    const search = searchParams.get("search");

    if (search) {
      onSearch(search);
      setSearchVal(search);
    }
  }, [searchParams, onSearch]);

  useEffect(() => {
    if (!filtersLoading) {
      onFiltersChange(getFilters());
    }
  }, [tldFilters, langFilters, countryFilters]);

  useEffect(() => {
    onCategoriesChange(
      categoryFilters.filter((c) => c.checked)?.map((c) => c.value)
    );
  }, [categoryFilters]);

  useEffect(() => {
    if (!filtersLoading) {
      onPriceFilter(priceFilters);
    }
  }, [priceFilters]);

  useEffect(() => {
    onShowFavorites(showFavorites);
  }, [showFavorites]);

  useEffect(() => {
    if (filtersLoading) return;

    let obj = {
      tldFilters,
      langFilters,
      countryFilters,
      categoryFilters,
      priceFilters,
      showFavorites,
    };

    sessionStorage.setItem("product_filters", JSON.stringify(obj));
  }, [
    filtersLoading,
    tldFilters,
    langFilters,
    countryFilters,
    categoryFilters,
    priceFilters,
    showFavorites,
  ]);

  useEffect(() => {
    if (search !== undefined && search !== searchVal) {
      setSearchVal(search);
    }
  }, [search]);

  useEffect(() => {
    if (filtersLoading) {
      fetchFilters();
    }
  }, []);

  return (
    <div>
      <div className="flex justify-between font-medium text-[#6b7280]">
        <div className="flex flex-wrap gap-[8px]">
          <Input
            allowClear
            $height="40px"
            value={searchVal}
            placeholder={t("Search")}
            onChange={handleSearchChange}
            className="w-[210px] px-[16px]"
            prefix={<SearchIcon className="h-[20px] w-[20px]" />}
          />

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
            label="Lang"
            options={langFilters}
            onOptionsChange={setLangFilters}
            namespace="Dashboard"
          />

          <FilterDropdown
            label="Country"
            options={countryFilters}
            onOptionsChange={setCountryFilters}
            namespace="Dashboard"
          />

          <PriceFilterDropdown
            label={"Price"}
            options={priceFilters}
            onOptionsChange={setPriceFilters}
          />
        </div>

        <div className="flex justify-end gap-[8px]">
          <HeartAddButton
            onClick={toggleShowFavorites}
            className="h-[40px] w-[40px] min-w-[40px]"
            icon={
              <HeartAddIcon
                stroke={showFavorites ? "#4BC34B" : "#475467"}
                className="text-content h-[22px] w-[22px]"
              />
            }
          />

          <Button
            onClick={toggleShowStatFilters}
            className="h-[40px] w-[40px] min-w-[40px]"
            icon={<FilterIcon className="h-[22px] w-[22px]" />}
          />

          <TrashButton
            onClick={handleReset}
            className="h-[40px] w-[40px] min-w-[40px]"
            icon={<TrashIcon className="h-[22px] w-[22px]" />}
          />
        </div>
      </div>

      <CustomCollapse ghost activeKey={showStatFilters + ""}>
        <Collapse.Panel key="true" header={false}>
          <div className="border-outline-2 mt-[22px] grid grid-cols-3 gap-x-[40px] gap-y-[30px] rounded-[8px] border px-[28px] py-[24px]">
            {[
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
                label: t("Visibility index"),
                min: 0,
                max: 200,
                step: 5,
              },
              {
                key: "RD",
                label: "Referring Domains",
                min: 0,
                max: 1000000,
                step: 10000,
              },
              {
                key: "TRAFFIC",
                label: "Traffic",
                min: 0,
                max: 300000000,
                step: 50000,
              },
              {
                key: "LD",
                label: "Linked Domains",
                min: 0,
                max: 7000000,
                step: 15000,
              },
            ].map((item, index) => (
              <div key={index}>
                <div className="pb-[10px]">
                  <div className="text-content text-14">{item.label}</div>
                </div>

                <JointInput>
                  <InputNumber
                    value={statFilters[index]?.min}
                    onChange={handleStatInputChange(index, "min")}
                    min={0}
                    max={item.max - 1}
                    step={item.step}
                  />
                  <InputNumber
                    value={statFilters[index]?.max}
                    onChange={handleStatInputChange(index, "max")}
                    min={1}
                    max={item.max}
                    step={item.step}
                  />
                </JointInput>
              </div>
            ))}
          </div>
        </Collapse.Panel>
      </CustomCollapse>
    </div>
  );
}

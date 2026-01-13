"use client";

import { Input } from "antd";
import { useTranslations } from "next-intl";
import { SearchIcon } from "@/components/Icons";
import React, { useEffect, useState } from "react";
import { IFilter, IFilterOpts } from "@/types/filter";
import FilterDropdown from "@/components/Customized/FilterDropdown";

interface FAQsFiltersProps {
  onSearch: (val: string) => void;
  onCategoryChange: (filters: IFilter[]) => void;
}

export default function FAQsFilters({
  onSearch,
  onCategoryChange,
}: FAQsFiltersProps) {
  const t = useTranslations("faq.filters");

  const [searchVal, setSearchVal] = useState("");
  const [categoryFilters, setCategoryFilters] = useState<IFilterOpts[]>([
    { value: "General", checked: false },
    { value: "Billing", checked: false },
    { value: "Technical", checked: false },
    { value: "Account", checked: false },
  ]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchVal(value);
    onSearch(value);
  };

  const getFilters = (): IFilter[] => {
    const checked = categoryFilters.filter((c) => c.checked);

    return checked.length
      ? [
          {
            col: "CATEGORY",
            search: checked.map((c) => `'${c.value}'`).join(" | "),
          },
        ]
      : [];
  };

  useEffect(() => {
    onCategoryChange(getFilters());
  }, [categoryFilters]);

  return (
    <div className="flex items-center gap-3 pb-6 font-medium text-[#6b7280]">
      {/* Search */}
      <Input
        placeholder={t("search")}
        value={searchVal}
        onChange={handleSearchChange}
        prefix={<SearchIcon />}
        className="!h-[40px] !w-[340px]"
      />

      {/* Category Filter */}
      <FilterDropdown
        label="category"
        options={categoryFilters}
        onOptionsChange={setCategoryFilters}
        namespace="faq.filters"
      />
    </div>
  );
}

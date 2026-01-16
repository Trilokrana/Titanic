"use client";

import { Input } from "antd";
import { useTranslations } from "next-intl";
import { SearchIcon } from "@/components/Icons";
import type { IFilterOpts } from "@/types/filter";
import { useEffect, useMemo, useState } from "react";
import FilterDropdown from "@/components/Customized/FilterDropdown";

interface ResourceHubFiltersProps {
  categories: IFilterOpts[];
  subcategoryMap: Record<string, IFilterOpts[]>;
  onSearch: (val: string) => void;
  onCategoryChange: (categories: string[]) => void;
  onSubcategoryChange: (subcategories: string[]) => void;
}

export default function ResourceHubFilters({
  categories: initialCategories,
  subcategoryMap,
  onSearch,
  onCategoryChange,
  onSubcategoryChange,
}: ResourceHubFiltersProps) {
  const t = useTranslations("ResourceHub.filters");

  const [searchValue, setSearchValue] = useState("");
  const [categoryOptions, setCategoryOptions] =
    useState<IFilterOpts[]>(initialCategories);
  const [subcategoryOptions, setSubcategoryOptions] = useState<IFilterOpts[]>(
    []
  );

  useEffect(() => {
    setCategoryOptions(initialCategories);
  }, [initialCategories]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchValue(value);
    onSearch(value);
  };

  const selectedCategories = useMemo(
    () => categoryOptions.filter((c) => c.checked).map((c) => c.value),
    [categoryOptions]
  );

  useEffect(() => {
    onCategoryChange(selectedCategories);

    const mergedSubcategories = selectedCategories.flatMap(
      (cat) => subcategoryMap[cat] || []
    );

    // Deduplicate by value
    const uniqueMap = new Map<string, IFilterOpts>();
    mergedSubcategories.forEach((sub) => {
      uniqueMap.set(sub.value, sub);
    });

    const uniqueSubcategories = Array.from(uniqueMap.values());

    setSubcategoryOptions((prev) =>
      uniqueSubcategories.map((opt) => ({
        ...opt,
        checked: prev.some((p) => p.value === opt.value && p.checked),
      }))
    );

    if (selectedCategories.length === 0) {
      setSubcategoryOptions([]);
      onSubcategoryChange([]);
    }
  }, [selectedCategories, subcategoryMap]);

  useEffect(() => {
    const selectedSubcategories = subcategoryOptions
      .filter((s) => s.checked)
      .map((s) => s.value);

    onSubcategoryChange(selectedSubcategories);
  }, [subcategoryOptions]);

  return (
    <div className="flex items-center gap-3 pb-6 flex-wrap">
      {/* Search */}
      <Input
        placeholder={t("search")}
        value={searchValue}
        onChange={handleSearchChange}
        prefix={<SearchIcon />}
        className="!h-[40px] !w-[340px] min-w-[200px]"
        allowClear
      />

      {/* Category */}
      <FilterDropdown
        label={t("category")}
        options={categoryOptions}
        onOptionsChange={setCategoryOptions}
        enableTranslate={false}
      />

      {/* Subcategory */}
      {subcategoryOptions.length > 0 && (
        <FilterDropdown
          label={t("subcategory")}
          options={subcategoryOptions}
          onOptionsChange={setSubcategoryOptions}
          enableTranslate={false}
        />
      )}
    </div>
  );
}

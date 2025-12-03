import { SearchIcon, TrashIcon } from "@/components/Icons";
import { CountriesFilters } from "@/data/countries";
import { useTranslations,useLocale } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import Button from "../Customized/Button";
import FilterDropdown from "../Customized/FilterDropdown";
import Input from "../Customized/Input";
import { TrashButton } from "../Others/CustomHovers";

interface AdminBatchFiltersProps {
  onSearch: (val: string) => void;
  onReset: () => void;
}

export default function AdminBatchFilters({
  onSearch,
  onReset,
}: AdminBatchFiltersProps) {
  const { t } = useTranslation("global");
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchVal, setSearchVal] = useState("");

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSearch(e.target.value);
    setSearchVal(e.target.value);
  };

  useEffect(() => {
    const search = searchParams.get("search");
    if (search) {
      onSearch(search);
      setSearchVal(search);
    }
  }, [searchParams, onSearch]);

  return (
    <div className="text-[#6b7280] flex justify-between">
      <div className="flex flex-wrap gap-[8px]">
        <FilterDropdown
          label="Country"
          options={CountriesFilters.map((i: any) => ({
            value: i,
            checked: false,
          }))}
          onOptionsChange={(opt) => {}}
        />
        <FilterDropdown
          label="TLD"
          options={CountriesFilters.map((i: any) => ({
            value: i,
            checked: false,
          }))}
          onOptionsChange={(opt) => {}}
        />
        <FilterDropdown
          label="Language"
          options={CountriesFilters.map((i: any) => ({
            value: i,
            checked: false,
          }))}
          onOptionsChange={(opt) => {}}
        />
        <FilterDropdown
          label="Category"
          options={CountriesFilters.map((i: any) => ({
            value: i,
            checked: false,
          }))}
          onOptionsChange={(opt) => {}}
        />
      </div>

      <div className="flex justify-end gap-[8px]">
        <Button className="h-[40px]">Delete</Button>
        <Button className="h-[40px]">Missing Information</Button>
        <Input
          allowClear
          $height="40px"
          value={searchVal}
          placeholder={t("Search")}
          onChange={handleSearchChange}
          className="w-[210px] px-[16px]"
          prefix={<SearchIcon className="h-[15px] w-[15px]" />}
        />
      </div>
    </div>
  );
}

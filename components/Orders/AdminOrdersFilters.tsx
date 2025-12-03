import { SearchIcon } from "@/components/Icons";
import { useTranslations,useLocale } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import Input from "../Customized/Input";

interface AdminOrdersFiltersProps {
  onSearch: (val: string) => void;
  onReset: () => void;
}

export default function AdminOrdersFilters({
  onSearch,
  onReset,
}: AdminOrdersFiltersProps) {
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
        <Input
          allowClear
          $height="40px"
          value={searchVal}
          placeholder={t("Search")}
          onChange={handleSearchChange}
          className="w-[320px] px-[16px]"
          prefix={<SearchIcon className="h-[20px] w-[20px]" />}
        />
      </div>
    </div>
  );
}

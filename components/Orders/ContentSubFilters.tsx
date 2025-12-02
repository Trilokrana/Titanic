import { SearchIcon, TrashIcon } from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import { OrderStatus, OrderTypes } from "@/data/statuses";
import { IDateRange, IFilterOpts } from "@/types/filter";
import Axios from "@/utils/axios";
import { resetFilter } from "@/utils/functions";
import dayjs from "dayjs";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import React, { useEffect, useState } from "react";
import Button from "../Customized/Button";
import DateDropdown from "../Customized/DateDropdown";
import FilterDropdown from "../Customized/FilterDropdown";
import Input from "../Customized/Input";
import { TrashButton } from "../Others/CustomHovers";
import { useRouter } from "@/i18n/routing";

interface ContentSubFiltersProps {
  onSearch: (val: string) => void;
  onReset: () => void;
  onStautsFilter: (val: string[]) => void;
  onDateFilter: (val: IDateRange) => void;
}

export default function ContentSubFilters({
  onSearch,
  onReset,
  onStautsFilter,
  onDateFilter,
}: ContentSubFiltersProps) {
  const { customer } = useShared();
  const t = useTranslations("Orders");
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [searchVal, setSearchVal] = useState("");
  const [statusFilters, setStatusFilters] = useState<IFilterOpts[]>([]);
  const [dateFilters, setDateFilters] = useState<IDateRange>({
    start: null,
    end: null,
  } as IDateRange);

  const handleReset = () => {
    resetFilter(setStatusFilters);
    setSearchVal("");
    onReset();
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSearch(e.target.value);
    setSearchVal(e.target.value);
  };

  const fetchFilters = async () => {
    const { data, error } = await Axios.post(
      "/api/v2/orders/get-orders-projects",
    ).then((res) => res.data);

    if (!!!error) {
      setStatusFilters(
        [
          "INCOMPLETE",
          "INCOMPLETE_EXPIRED",
          "TRIALING",
          "ACTIVE",
          "PAST_DUE",
          "CANCELED",
          "UNPAID",
          "PAUSED",
        ].map((i: any) => ({
          value: i,
          checked: false,
        })),
      );
    }

    setLoading(false);
  };

  useEffect(() => {
    if (loading) {
      fetchFilters();
    }
  }, [loading]);

  // useEffect(() => {
  //   if (!!router.query.search) {
  //     let { search }: any = router.query;
  //     onSearch(search);
  //     setSearchVal(search);
  //   }
  // }, [router.query]);

  return (
    <div className="text-[#6b7280] flex justify-between">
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
          label="Status"
          options={statusFilters}
          onOptionsChange={(opts) => {
            setStatusFilters(opts);
            onStautsFilter(opts.filter((o) => o.checked).map((o) => o.value));
          }}
        />
        <DateDropdown
          value={[
            // @ts-ignore
            dateFilters.start
              ? dayjs(dateFilters.start, "DD-MM-YYYY")
              : undefined,
            // @ts-ignore
            dateFilters.end ? dayjs(dateFilters.end, "DD-MM-YYYY") : undefined,
          ]}
          format="DD-MM-YYYY"
          onChange={(vals, [_start, _end]) => {
            setDateFilters({ start: _start, end: _end });
            onDateFilter({ start: _start, end: _end });
          }}
        />
      </div>

      <div className="flex justify-end gap-[8px]">
        <TrashButton
          onClick={handleReset}
          className="h-[40px] w-[40px] min-w-[40px]"
          icon={<TrashIcon className="h-[22px] w-[22px]" />}
        />
      </div>
    </div>
  );
}

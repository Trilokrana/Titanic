import { SearchIcon, TrashIcon } from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import { OrderStatus, OrderTypes } from "@/data/statuses";
import { IDateRange, IFilterOpts } from "@/types/filter";
import Axios from "@/utils/axios";
import { resetFilter } from "@/utils/functions";
import { CloudDownloadOutlined, FileSyncOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/routing";

import React, { useEffect, useState } from "react";
import Button from "../Customized/Button";
import DateDropdown from "../Customized/DateDropdown";
import FilterDropdown from "../Customized/FilterDropdown";
import Input from "../Customized/Input";
import { TrashButton } from "../Others/CustomHovers";
import { Badge } from "antd";
import { useRouter } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";

interface OrdersFiltersProps {
  project: string;
  onSearch: (val: string) => void;
  onReset: () => void;
  onGenerateReport: () => void;
  onProductsFilter: (val: string[]) => void;
  onStautsFilter: (val: string[]) => void;
  onProjectFilter: (val: string[]) => void;
  onDateFilter: (val: IDateRange) => void;
}

export default function OrdersFilters({
  project = "",
  onSearch,
  onReset,
  onGenerateReport,
  onProductsFilter,
  onStautsFilter,
  onProjectFilter,
  onDateFilter,
}: OrdersFiltersProps) {
  const { customer } = useShared();
  const t = useTranslations("Orders");
  const router = useRouter();
  const searchParams = useSearchParams();

  const [loading, setLoading] = useState(true);
  const [searchVal, setSearchVal] = useState("");
  const [productFilters, setProductFilters] = useState<IFilterOpts[]>([]);
  const [projectFilters, setProjectFilters] = useState<IFilterOpts[]>([]);
  const [statusFilters, setStatusFilters] = useState<IFilterOpts[]>([]);
  const [dateFilters, setDateFilters] = useState<IDateRange>({
    start: null,
    end: null,
  } as IDateRange);

  const handleReset = () => {
    resetFilter(setProductFilters);
    resetFilter(setStatusFilters);
    resetFilter(setProjectFilters);
    setSearchVal("");
    onReset();
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSearch(e.target.value);
    setSearchVal(e.target.value);
  };

  const fetchFilters = async () => {
    const projects = await Axios.post(
      "/api/v2/orders/get-orders-projects"
    ).then((res) => res.data);

    if (Array.isArray(projects)) {
      setProductFilters(
        OrderTypes.map((i: any) => ({
          value: i,
          checked: false,
        }))
      );

      setProjectFilters(
        projects?.map((i: any) => ({
          value: i,
          checked: false,
        })) || []
      );

      setStatusFilters(
        OrderStatus.map((i: any) => ({
          value: i,
          checked: false,
        }))
      );
    }

    setLoading(false);
  };

  useEffect(() => {
    if (loading) {
      fetchFilters();
    }
  }, [loading]);

  useEffect(() => {
    // Get the 'search' param specifically
    const search = searchParams.get("search");

    if (search) {
      onSearch(search);
      setSearchVal(search);
    }
  }, [searchParams]);

  return (
    <div className="text-[#6b7280] flex justify-between">
      <div className="flex flex-wrap gap-[8px]">
        <Input
          allowClear
          $height="40px"
          value={searchVal}
          placeholder={t("Search")}
          onChange={handleSearchChange}
          className="!w-[210px] px-[16px]"
          prefix={<SearchIcon className="h-[20px] w-[20px]" />}
        />

        <FilterDropdown
          label="Products"
          options={productFilters}
          onOptionsChange={(opts) => {
            setProductFilters(opts);
            onProductsFilter(opts.filter((o) => o.checked).map((o) => o.value));
          }}
          className="!h-[40px] !text-[14px] rounded-lg!"
        />
        <FilterDropdown
          label="Status"
          options={statusFilters}
          onOptionsChange={(opts) => {
            setStatusFilters(opts);
            onStautsFilter(opts.filter((o) => o.checked).map((o) => o.value));
          }}
          className="!h-[40px] !text-[14px] rounded-lg!"
        />
        <FilterDropdown
          label="Projects"
          enableTranslate={false}
          options={projectFilters}
          onOptionsChange={(opts) => {
            setProjectFilters(opts);
            onProjectFilter(opts.filter((o) => o.checked).map((o) => o.value));
          }}
          className="!h-[40px] !text-[14px] rounded-lg!"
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
          className="!h-[40px] !text-[14px]"
        />
      </div>

      <div className="flex justify-end gap-[8px]">
        <Badge dot>
          <Button
            icon={<FileSyncOutlined />}
            onClick={onGenerateReport}
            className="!h-[40px] !text-[14px]"
          >
            {t("Generate Report")}
          </Button>
        </Badge>
        <Link
          target="_blank"
          href={`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v2/orders/export-orders?customer_id=${customer.ID}&project=${project}`}
        >
          <Button icon={<CloudDownloadOutlined />} className="!h-[40px]">
            Export
          </Button>
        </Link>
        <TrashButton
          onClick={handleReset}
          className="!h-[40px] !w-[40px] !min-w-[40px]"
          icon={<TrashIcon className="!h-[22px] !w-[22px]" />}
        />
      </div>
    </div>
  );
}

import { IFilter, IFilterOpts } from "@/types/filter";
import { resetFilter } from "@/utils/functions";
import { TrashIcon } from "@heroicons/react/24/outline";
import { useRouter } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import FilterDropdown from "../Customized/FilterDropdown";
import { TrashButton } from "./CustomHovers";
import Axios from "@/utils/axios";
import Button from "../Customized/Button";
import { CloudDownloadIcon, SearchIcon } from "../Icons";
import { DatePicker, Input, Select } from "antd";
import dayjs, { Dayjs } from "dayjs";
import Show from "./Show";
import { useShared } from "@/context/SharedContext";
import { useTranslations } from "next-intl";
const { RangePicker } = DatePicker;
const { Option } = Select;

interface CustomersFiltersProps {
  // filtersApplied: boolean;
  onSearch: (val: string) => void;
  onFiltersChange: (filters: IFilter[]) => void;
  onColFilterChange: (val: string[]) => void;
  onDaysRangeChange: (startDate: string, endDate: string) => void;
  onReset: () => void;
}

export default function CustomersFilters({
  onSearch,
  onReset,
  onFiltersChange,
  onDaysRangeChange,
  onColFilterChange,
}: CustomersFiltersProps) {
  const t = useTranslations("AdminCustomers.filters");
  const router = useRouter();
  const searchParams = useSearchParams();

  const { internalUser } = useShared();

  const [isExporting, setIsExporting] = useState(false);
  const [searchVal, setSearchVal] = useState("");
  const [daysRange, setDaysRange] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [statusFilters, setStatusFilters] = useState<IFilterOpts[]>([
    {
      value: "REGISTERED",
      checked: false,
    },
    {
      value: "CUSTOMER",
      checked: false,
    },
    {
      value: "DEACTIVATED",
      checked: false,
    },
  ]);
  const [colFilters, setColFilters] = useState<IFilterOpts[]>([
    { label: "DATE", value: "CREATED_AT", checked: true },
    { label: "ID", value: "ID", checked: true },
    { label: "NAME", value: "NAME", checked: true },
    { label: "COMPANY", value: "COMPANY", checked: true },
    { label: "EMAIL", value: "EMAIL", checked: true },
    { label: "PHONE", value: "PHONE", checked: true },
    { label: "APPROVED IN", value: "APPROVED IN", checked: true },
    { label: "BUDGET", value: "BUDGET", checked: true },
    { label: "BALANCE", value: "BALANCE", checked: true },
    { label: "LTV", value: "LTV", checked: true },
    { label: "TOTAL ORDERS", value: "TOTAL_ORDERS", checked: true },
    { label: "LAST LOGIN", value: "LAST_LOGGED_IN", checked: true },
    { label: "CART ACTIVITY", value: "LAST_CART_ACTIVITY", checked: true },
    { label: "CHECKOUT", value: "LAST_CHECKOUT_SESSION", checked: true },
    { label: "CART (C)", value: "CART (C)", checked: true },
    { label: "CART (T)", value: "CART (T)", checked: true },
    { label: "FPV", value: "FPV", checked: true },
    { label: "COMPANY TYPE", value: "COMPANY_TYPE", checked: true },
    { label: "NEW BUDGET", value: "NEW_BUDGET", checked: true },
    { label: "SEO EXPERTISE", value: "SEO_KNOWLEDGE", checked: true },
    { label: "SEO TOOLS USAGE", value: "SEO_TOOLS_USED", checked: true },
    { label: "INTERESTS", value: "INTERESTS", checked: true },
    { label: "REF SOURCES", value: "SOURCES", checked: true },
    { label: "OTHER SOURCE", value: "OTHER_SOURCE", checked: true },
    { label: "LEAD SCORE", value: "LEAD_SCORE", checked: true },
    { label: "UTM SOURCE", value: "UTM_SOURCE", checked: true },
    { label: "UTM MEDIUM", value: "UTM_MEDIUM", checked: true },
    { label: "UTM CAMPAIGN", value: "UTM_CAMPAIGN", checked: true },
    { label: "UTM TERM", value: "UTM_TERM", checked: true },
    { label: "UTM CONTENT", value: "UTM_CONTENT", checked: true },
    { label: "REG SOURCE", value: "REG SOURCE", checked: true },
    { label: "UTM", value: "UTM", checked: true },
    { label: "VERIFICATION", value: "VERIFICATION", checked: true },
    { label: "STATUS", value: "STATUS", checked: true },
    { label: "ACTIONS", value: "ACTIONS", checked: true },
    { label: "SOURCE", value: "SOURCE", checked: true },
  ] as unknown as IFilterOpts[]);

  const setStartDateEndDate = (days: string) => {
    const currentDate = new Date();
    const pastDate = new Date();
    pastDate.setDate(currentDate.getDate() - Number(days));

    const endDate = currentDate.toISOString().split("T")[0];
    const startDate = pastDate.toISOString().split("T")[0];
    setStartDate(startDate);
    setEndDate(endDate);
  };

  // Disable future dates
  const disabledDate = (current: Dayjs | null): boolean => {
    return !!current && current > dayjs().endOf("day");
  };

  const handleDaysChange = (days: string) => {
    if (days == "") {
      setDaysRange("");
      setStartDate("");
      setEndDate("");
    } else {
      setDaysRange(days);
      setStartDateEndDate(days);
    }
  };

  const handleDateRangeChange = (dates: any, dateStrings: [string, string]) => {
    if (!dateStrings[0] && !dateStrings[1]) {
      setDaysRange("");
    } else {
      setDaysRange("Custom");
    }
    setStartDate(dateStrings[0]);
    setEndDate(dateStrings[1]);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSearch(e.target.value);
    setSearchVal(e.target.value);
  };

  const handleReset = () => {
    resetFilter(setStatusFilters);
    setDaysRange("");
    setSearchVal("");
    setStartDate("");
    setEndDate("");
    onReset();
  };

  const handleDownload = async () => {
    try {
      setIsExporting(true);
      const response = await Axios.post(
        "/api/admin/customer/get-customers",
        {
          startDate,
          endDate,
          filters: getFilters(),
          search: searchVal,
          download: true, // Set the download flag
        },
        {
          responseType: "blob",
        }
      );

      const blob = await response.data;
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `customers_${new Date().toISOString()}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading the file:", error);
    } finally {
      setIsExporting(false);
    }
  };

  const getFilters: () => any[] = () =>
    // @ts-ignore
    [
      // Define an array of filter objects with the column name and the state array
      { col: "STATUS", state: statusFilters },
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

  // Retrieve colFilters from localStorage on mount
  useEffect(() => {
    const storedCols = localStorage.getItem("customers_col_filters");
    if (storedCols) {
      try {
        const parsed = JSON.parse(storedCols);
        if (Array.isArray(parsed)) {
          setColFilters(parsed);
        }
      } catch (e: any) {
        console.log(e.message);
      }
    }
  }, []);

  useEffect(() => {
    const cols = colFilters
      ?.filter((item) => item.checked)
      ?.map((item) => item.value);
    onColFilterChange(cols);
    // Store colFilters in localStorage
    localStorage.setItem("customers_col_filters", JSON.stringify(colFilters));
  }, [colFilters]);

  useEffect(() => {
    onFiltersChange(getFilters());
  }, [statusFilters]);

  useEffect(() => {
    const cols = colFilters
      ?.filter((item) => item.checked)
      ?.map((item) => item.value);
    onColFilterChange(cols);
  }, [colFilters]);

  useEffect(() => {
    onDaysRangeChange(startDate, endDate);
  }, [startDate, endDate]);

  useEffect(() => {
    const search = searchParams.get("search");
    if (search) {
      setSearchVal(search);
      onSearch(search);
    }
  }, [searchParams, onSearch]);

  return (
    <div className="flex items-center justify-between gap-3 px-6 pb-6 font-medium text-[#6b7280]">
      <div className="flex items-center gap-3">
        <Input
          placeholder={t("search")}
          value={searchVal}
          onChange={handleSearchChange}
          prefix={<SearchIcon />}
          className="!h-[40px] !w-[240px]"
        />
        <FilterDropdown
          label="status"
          options={statusFilters}
          onOptionsChange={setStatusFilters}
          namespace="AdminCustomers.filters"
        />
        <Select
          onChange={handleDaysChange}
          value={daysRange}
          popupRender={(menu) => <div>{menu}</div>}
          placeholder={t("selectDaysRange")}
          className="!h-[40px] w-[140px]"
        >
          <Option value="">{t("all")}</Option>
          <Option value="30">{t("last30Days")}</Option>
          <Option value="60">{t("last60Days")}</Option>
          <Option value="90">{t("last90Days")}</Option>
          <Option value="Custom" disabled>
            {t("custom")}
          </Option>
        </Select>

        <RangePicker
          onChange={handleDateRangeChange}
          className="h-[40px] w-[260px]"
          value={
            startDate && endDate
              ? [dayjs(startDate), dayjs(endDate)]
              : [null, null]
          }
          disabledDate={disabledDate}
        />
        <Show IF={internalUser.PERMISSIONS?.includes("CUSTOMERS-ALL-view")}>
          <FilterDropdown
            label="show"
            options={colFilters}
            onOptionsChange={setColFilters}
            namespace="AdminCustomers.filters"
          />
        </Show>
      </div>

      <div className="flex-1"></div>

      <Show IF={internalUser.PERMISSIONS?.includes("CUSTOMERS-ALL-view")}>
        <div className="flex items-center gap-3">
          <Button
            className="!h-[40px]"
            loading={isExporting}
            onClick={handleDownload}
            icon={<CloudDownloadIcon />}
          >
            {t("export")}
          </Button>

          <TrashButton
            onClick={handleReset}
            className="h-[40px] !w-[40px]"
            icon={<TrashIcon className="!h-4 !w-4" />}
          ></TrashButton>
        </div>
      </Show>
    </div>
  );
}

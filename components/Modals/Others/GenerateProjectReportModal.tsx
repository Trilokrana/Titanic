import CustomModal from "@/components/Customized/CustomModal";
import GenerateReportSortGrid from "@/components/Others/GenerateReportSortGrid";
import { IEditColumn } from "@/components/Others/SortableCheckboxGroup";
import { Divider, ModalProps } from "antd";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";

import DateDropdown from "@/components/Customized/DateDropdown";
import FilterDropdown from "@/components/Customized/FilterDropdown";
import dayjs from "dayjs";

import { TrashIcon } from "@/components/Icons";
import { TrashButton } from "@/components/Others/CustomHovers";
import { OrderStatus, OrderTypes } from "@/data/statuses";
import { IDateRange, IFilterOpts } from "@/types/filter";
import Axios from "@/utils/axios";
import { resetFilter } from "@/utils/functions";
import Papa from "papaparse";

// NEW: icons for file types
import {
  FileExcelOutlined,
  FileTextOutlined,
  CheckCircleFilled,
} from "@ant-design/icons";
import Show from "@/components/Others/Show";
import { useMessage } from "@/hooks/useMessage";

const BASE_COLUMNS: Array<{ value: string; i18n: string; checked: boolean }> = [
  { i18n: "Publisher", value: "DOMAIN", checked: true },
  { i18n: "Traffic", value: "TRAFFIC", checked: true },
  { i18n: "Domain Rating (DR)", value: "DR", checked: true },
  { i18n: "RL Ratio", value: "RL_RATIO", checked: true },
  { i18n: "Price", value: "PRICE", checked: true },
  { i18n: "Target URL (Linkziel)", value: "TARGET_LINK", checked: true },
  { i18n: "Topic", value: "ARTICLE_HEADLINE", checked: true },
  { i18n: "Anchor Text", value: "ANCHOR_TEXT", checked: true },
  { i18n: "Order ID", value: "ORDER_ID", checked: true },
  { i18n: "Project", value: "PROJECT", checked: true },
  { i18n: "Status", value: "STATUS", checked: true },
  { i18n: "Backlink URL", value: "ORDER_BACKLINK", checked: true },
  { i18n: "Delivery Date", value: "FULFILLED_AT", checked: true },
  { i18n: "Created Date", value: "CREATED_AT", checked: true },
  { i18n: "Notes", value: "NOTES", checked: true },
  { i18n: "Domain Authority (DA)", value: "DA", checked: false },
  { i18n: "Spam Score (SPS)", value: "SS", checked: false },
  { i18n: "Visibility Index (SI)", value: "SI", checked: false },
  { i18n: "Referring Domains (RD)", value: "RD", checked: false },
  { i18n: "Linked Domains (LD)", value: "LD", checked: false },
  { i18n: "Country", value: "COUNTRY", checked: false },
  { i18n: "Language", value: "LANGUAGE", checked: false },
  { i18n: "Link Type", value: "LINK_TYPE", checked: false },
  { i18n: "Delivery Time", value: "DELIVERY_DAYS", checked: false },
];

type ExportType = "csv" | "excel";

interface GenerateProjectReportModalProps extends ModalProps {
  project?: string; // optional
  onProductsFilter?: (val: string[]) => void;
  onStatusFilter?: (val: string[]) => void;
  onDateFilter?: (val: IDateRange) => void;
}

export default function GenerateProjectReportModal({
  project,
  onProductsFilter,
  onStatusFilter,
  onDateFilter,
  ...props
}: GenerateProjectReportModalProps) {
  const t = useTranslations("Orders");
  const message = useMessage();
  const translatedItems = useMemo<IEditColumn[]>(
    () =>
      BASE_COLUMNS.map((c) => ({
        label: t(c.i18n),
        value: c.value,
        checked: c.checked,
      })),
    [t]
  );

  const [selectedFields, setSelectedFields] =
    useState<IEditColumn[]>(translatedItems);
  useEffect(() => {
    setSelectedFields((prev) => {
      const prevByValue = new Map(prev.map((p) => [p.value, p]));
      const merged: IEditColumn[] = [];
      prev.forEach((p) => {
        const fresh = translatedItems.find((x) => x.value === p.value)!;
        merged.push({
          ...fresh,
          checked: prevByValue.get(p.value)?.checked ?? fresh.checked,
        });
      });
      translatedItems.forEach((fresh) => {
        if (!prevByValue.has(fresh.value)) merged.push(fresh);
      });
      return merged;
    });
  }, [translatedItems]);

  const [loading, setLoading] = useState(true);
  const [productFilters, setProductFilters] = useState<IFilterOpts[]>([]);
  const [projectFilters, setProjectFilters] = useState<IFilterOpts[]>([]);
  const [statusFilters, setStatusFilters] = useState<IFilterOpts[]>([]);
  const [dateFilters, setDateFilters] = useState<IDateRange>({
    start: null,
    end: null,
  } as IDateRange);
  const [downloading, setDownloading] = useState(false);

  // NEW: export type state
  const [exportType, setExportType] = useState<ExportType>("csv");

  const handleReset = () => {
    resetFilter(setProductFilters);
    resetFilter(setStatusFilters);
    resetFilter(setProjectFilters);
    setDateFilters({ start: null, end: null });
  };

  const buildPayload = () => {
    const projects = projectFilters
      ?.filter((o) => o.checked)
      .map((o) => String(o.value));
    const products = productFilters
      ?.filter((o) => o.checked)
      .map((o) => String(o.value));
    const statuses = statusFilters
      ?.filter((o) => o.checked)
      .map((o) => String(o.value));
    const date =
      dateFilters?.start || dateFilters?.end
        ? { start: dateFilters.start, end: dateFilters.end }
        : undefined;
    return {
      products,
      statuses,
      date,
      projects: !!project ? [project] : projects,
    };
  };

  // Transform API data -> [{TranslatedHeader: value, ...}]
  const buildRows = (data: Array<Record<string, any>>) => {
    const activeCols = selectedFields.filter((c) => c.checked);
    const rows = (data || []).map((row) => {
      const obj: Record<string, any> = {};
      for (const col of activeCols) obj[col.label] = row[col.value] ?? "";
      return obj;
    });
    return rows;
  };

  const downloadCsv = (rows: Record<string, any>[]) => {
    const csv = Papa.unparse(rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const ts = dayjs().format("YYYYMMDD-HHmmss");
    a.href = url;
    a.download = `project-report-${ts}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  // Replace your current downloadExcel with this exceljs-based version
  const downloadExcel = async (rows: Record<string, any>[]) => {
    // dynamic import keeps bundle small
    const ExcelJS = await import("exceljs");
    const wb = new ExcelJS.Workbook();

    const ws = wb.addWorksheet("Report");

    // Headers = translated labels in the current selection & order
    const activeCols = selectedFields.filter((c) => c.checked);
    const headers = activeCols.map((c) => c.label);

    // Set header row
    ws.addRow(headers);

    // Append data rows in the same order as headers
    for (const r of rows) {
      ws.addRow(headers.map((h) => r[h] ?? ""));
    }

    // Optional: basic styling (bold header + auto-fit approximation)
    const headerRow = ws.getRow(1);
    headerRow.font = { bold: true };
    headerRow.alignment = { vertical: "middle" };
    ws.columns = headers.map((h) => ({
      header: h,
      width: Math.min(Math.max(String(h).length + 2, 12), 40),
    }));

    // Generate and download
    const buffer = await wb.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const ts = dayjs().format("YYYYMMDD-HHmmss");
    a.href = url;
    a.download = `project-report-${ts}.xlsx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleGenerate = async () => {
    try {
      setDownloading(true);
      const payload = buildPayload();

      const res = await Axios.post("/api/v2/projects/generate-report", payload);
      const { data } = res.data || {};
      const rows = buildRows((data as Array<Record<string, any>>) || []);

      if (exportType === "excel") {
        await downloadExcel(rows);
      } else {
        downloadCsv(rows);
      }

      message.success(t("Report downloaded!"));
    } catch (e) {
      console.error("Report generation failed:", e);
      message.error("Report generation failed");
    } finally {
      setDownloading(false);
    }
  };

  const fetchFilters = async () => {
    const { data, error } = await Axios.post(
      "/api/v2/orders/get-orders-projects"
    ).then((res) => res.data);

    if (!!!error) {
      setProductFilters(
        OrderTypes.map((i: any) => ({
          value: i,
          checked: false,
        }))
      );

      setProjectFilters(
        data?.map((i: any) => ({
          value: i,
          checked: false,
        }))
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

  return (
    <CustomModal
      {...props}
      title={false}
      width={600}
      okText={downloading ? t("Generating") : t("Generate")}
      okButtonProps={{ loading: downloading, disabled: downloading }}
      onOk={handleGenerate}
    >
      <div className="text-18 leading-[28px] font-semibold text-[#475467]">
        {t("Generate Report")}
      </div>

      <div className="text-14 mt-[14px] leading-20 text-[#475467]">
        {t(
          "Select the fields you want to export, arrange them in the desired order, and click Generate to create your report"
        )}
      </div>

      <div className="mt-[16px] mb-[16px] flex flex-wrap gap-[8px]">
        <Show IF={!!!project}>
          <FilterDropdown
            label={t("Projects")}
            className="flex-1 rounded-lg!"
            options={projectFilters}
            onOptionsChange={(opts) => {
              setProjectFilters(opts);
            }}
          />
        </Show>
        <FilterDropdown
          label={t("Products")}
          className="flex-1 rounded-lg!"
          options={productFilters}
          onOptionsChange={(opts) => {
            setProductFilters(opts);
            onProductsFilter?.(
              opts.filter((o) => o.checked).map((o) => o.value as string)
            );
          }}
        />
        <FilterDropdown
          label={t("Status")}
          className="flex-1 rounded-lg!"
          options={statusFilters}
          onOptionsChange={(opts) => {
            setStatusFilters(opts);
            onStatusFilter?.(
              opts.filter((o) => o.checked).map((o) => o.value as string)
            );
          }}
        />
        <DateDropdown
          className="flex-1"
          value={[
            // @ts-ignore DateDropdown accepts dayjs | undefined
            dateFilters.start
              ? dayjs(dateFilters.start, "DD-MM-YYYY")
              : undefined,
            // @ts-ignore
            dateFilters.end ? dayjs(dateFilters.end, "DD-MM-YYYY") : undefined,
          ]}
          format="DD-MM-YYYY"
          onChange={(vals, [_start, _end]) => {
            const next = { start: _start, end: _end } as IDateRange;
            setDateFilters(next);
            onDateFilter?.(next);
          }}
        />
        <TrashButton
          onClick={handleReset}
          className="h-[40px] w-[40px] min-w-[40px]"
          icon={<TrashIcon className="h-[22px] w-[22px]" />}
        />
      </div>

      <Divider style={{ borderBlockColor: "#E4E7EC" }} />

      <div className="mb-[16px]">
        <GenerateReportSortGrid
          items={selectedFields}
          onChange={setSelectedFields}
        />
      </div>

      <div className="mt-[20px] grid grid-cols-2 gap-5">
        <SelectCard
          active={exportType === "csv"}
          onClick={() => setExportType("csv")}
          icon={<FileTextOutlined />}
          title="CSV"
          desc={t("Export as CSV")}
        />
        <SelectCard
          active={exportType === "excel"}
          onClick={() => setExportType("excel")}
          icon={<FileExcelOutlined />}
          title="Excel"
          desc={t("Export as Excel")}
        />
      </div>

      <Divider style={{ borderBlockColor: "#E4E7EC" }} />
    </CustomModal>
  );
}

const SelectCard = ({
  active,
  onClick,
  icon,
  title,
  desc,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  desc: string;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`relative w-full rounded-lg border px-4 py-3 text-left transition ${active
      ? "border-2 border-[#155EEF] bg-[#F5F8FF]"
      : "border-2 border-[#E4E7EC] bg-white hover:border-[#D0D5DD]"
      }`}
  >
    {/* check badge */}
    <span className="absolute top-2 right-2">
      <CheckCircleFilled
        style={{ color: active ? "#155EEF" : "#D0D5DD", fontSize: 18 }}
      />
    </span>

    <div className="flex items-center gap-3">
      <span className="text-20">{icon}</span>
      <div className="flex flex-col">
        <span
          className={`text-14 ${active
            ? "font-semibold text-[#155EEF]"
            : "font-medium text-[#101828]"
            }`}
        >
          {title}
        </span>
        <span className="text-12 mt-[2px] leading-[16px] text-[#667085]">
          {desc}
        </span>
      </div>
    </div>
  </button>
);

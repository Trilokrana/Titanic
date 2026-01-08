"use client";

import Button from "@/components/Customized/Button";
import CustomTooltip from "@/components/Customized/Tooltip";
import {
  CloudDownloadIcon,
  CopyIcon,
  InfoCircleIcon,
} from "@/components/Icons";
import FetchBalanceTransactionsModal from "@/components/Modals/Others/FetchBalanceTransactionsModal";
import IUProtected, { hasPermission } from "@/components/Others/IUProtected";
import Show from "@/components/Others/Show";
import { useShared } from "@/context/SharedContext";
import Axios from "@/utils/axios";
import { formatNumber } from "@/utils/functions";
import { StarIcon } from "@heroicons/react/24/outline";
import { Select, Statistic } from "antd";
import { useMessage } from "@/hooks/useMessage";
import copy from "copy-to-clipboard";
import Spinner from "@/components/Customized/Spinner";
import { Link } from "@/i18n/routing";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

type CustomerStats = {
  total_balance?: number;
  total_mixed_balance?: number;
  credit_balance?: number;
  total_customers?: number;
  total_registered?: number;
  total_users?: number;
  first_order_avg_time_diff_sec?: number;
  bounce_rate?: number;
  churn_rate?: number;
  retention_rate?: number;
  avg_order_price?: number;
  total_revenue?: number;
  conversion_rate?: number;
};

type TIndustryWiseStats = {
  INDUSTRY: string;
  CUSTOMERS: number;
  BOUNCE_RATE: number;
  CONVERSION_RATE: number;
  AVG_FIRST_ORDER_TIME: number;
  AVG_ORDER_PRICE: number;
  LTV: number;
};

type TIndustryWiseConversions = {
  INDUSTRY: string;
  OVERALL_CONVERSION_RATE: number;
  BACKLINK_CONVERSION_RATE: number;
  FORENLINK_CONVERSION_RATE: number;
  LINK_PACKAGE_CONVERSION_RATE: number;
};

type TIndustryRevenue = {
  INDUSTRY: string;
  BACKLINK: number;
  LINKPACKAGE: number;
  FORENLINK: number;
};

const months = Array.from({ length: 12 }, (_, i) => ({
  value: (i + 1).toString(),
  label: new Date(0, i).toLocaleString("en", { month: "long" }),
}));

const years = Array.from({ length: 2 }, (_, i) => {
  const currentYear = new Date().getFullYear();
  return {
    value: (currentYear - i).toString(),
    label: (currentYear - i).toString(),
  };
});

export default function AdminDashboardPage() {
  const t = useTranslations("AdminDashboard");
  const { internalUser } = useShared();
  const message = useMessage();

  const [stats, setStats] = useState<CustomerStats>({});
  const [industryStats, setIndustryStats] = useState<TIndustryWiseStats[]>([]);
  const [industryConversions, setIndustryConversions] = useState<
    TIndustryWiseConversions[]
  >([]);
  const [revenue, setRevenue] = useState<TIndustryRevenue[]>([]);

  const [loadingStats, setLoadingStats] = useState(false);
  const [loadingRevenue, setLoadingRevenue] = useState(false);
  const [exportBalanceLoading, setExportBalanceLoading] = useState(false);
  const [balanceModalVisible, setBalanceModalVisible] = useState(false);

  const [month, setMonth] = useState<string | undefined>();
  const [year, setYear] = useState<string | undefined>();

  const fetchAllStats = async () => {
    try {
      setLoadingStats(true);

      const [
        overview,
        balance,
        behavior,
        performance,
        industryStatsRes,
        conversionsRes,
      ] = await Promise.all([
        hasPermission(internalUser.PERMISSIONS, [
          "ANALYTICS-CUSTOMERS-overview",
        ])
          ? Axios.post("/api/admin/analytics/customers-overview")
          : ({} as any),
        hasPermission(internalUser.PERMISSIONS, ["ANALYTICS-CUSTOMERS-balance"])
          ? Axios.post("/api/admin/analytics/customers-balance")
          : ({} as any),
        hasPermission(internalUser.PERMISSIONS, [
          "ANALYTICS-CUSTOMERS-behavior",
        ])
          ? Axios.post("/api/admin/analytics/customers-behavior")
          : ({} as any),
        hasPermission(internalUser.PERMISSIONS, [
          "ANALYTICS-CUSTOMERS-performance",
        ])
          ? Axios.post("/api/admin/analytics/customers-performance")
          : ({} as any),
        hasPermission(internalUser.PERMISSIONS, ["ANALYTICS-INDUSTRY-stats"])
          ? Axios.post("/api/admin/analytics/industry-stats")
          : { data: [] },
        hasPermission(internalUser.PERMISSIONS, [
          "ANALYTICS-INDUSTRY-conversions",
        ])
          ? Axios.post("/api/admin/analytics/industry-conversions")
          : { data: [] },
      ]);

      setStats({
        ...overview.data,
        ...balance.data,
        ...behavior.data,
        ...performance.data,
      });
      setIndustryStats(industryStatsRes.data.industryWiseStats || []);
      setIndustryConversions(conversionsRes.data.industryWiseConversions || []);
    } catch (error: any) {
      // eslint-disable-next-line no-console
      console.error(error);
      message.error(error.message || t("statsError"));
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchRevenue = async () => {
    if (
      !hasPermission(internalUser.PERMISSIONS, ["ANALYTICS-INDUSTRY-revenue"])
    )
      return;

    try {
      setLoadingRevenue(true);
      const res = await Axios.post("/api/admin/analytics/industry-revenue", {
        month,
        year,
      });
      setRevenue(res.data || []);
    } catch (error: any) {
      message.error(error.message || t("revenueError"));
    } finally {
      setLoadingRevenue(false);
    }
  };

  const exportCustomerBalance = async () => {
    try {
      setExportBalanceLoading(true);
      const res = await Axios.post(
        "/api/admin/analytics/get-customers-balance"
      );
      downloadBalanceCSV(res.data);
    } catch (error: any) {
      message.error(error.message || t("exportError"));
    } finally {
      setExportBalanceLoading(false);
    }
  };

  const downloadBalanceCSV = (array: { [key: string]: string }[]) => {
    if (array.length === 0) return;
    const headers =
      Object.keys(array[0])
        .map((key) => key.charAt(0).toUpperCase() + key.slice(1))
        .join(",") + "\n";

    let csv = headers;
    array.forEach((item) => {
      const row = Object.values(item)
        .map((v) =>
          typeof v === "string" && (v.includes(",") || v.includes('"'))
            ? `"${v.replace(/"/g, '""')}"`
            : v
        )
        .join(",");
      csv += row + "\n";
    });

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = "customer_balance.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    fetchAllStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchRevenue();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month, year]);

  return (
    <>
      <FetchBalanceTransactionsModal
        open={balanceModalVisible}
        onCancel={() => setBalanceModalVisible(false)}
      />

      <div className="flex justify-between items-center">
        <div className="text-content text-22 font-medium leading-[38px]">
          {t("title")}
        </div>

        <div className="flex gap-3">
          <IUProtected permissions={["ANALYTICS-PRODUCTS-popular"]}>
            <Link href={"/admin/products/popular"}>
              <Button
                className="h-[40px]"
                icon={<StarIcon className="w-5 stroke-[#CECFD2]" />}
              >
                {t("popularProducts")}
              </Button>
            </Link>
          </IUProtected>

          <IUProtected permissions={["ANALYTICS-CUSTOMERS-balance"]}>
            <Button
              className="h-[40px]"
              onClick={() => setBalanceModalVisible(true)}
              icon={<CloudDownloadIcon />}
            >
              {t("balanceTransactions")}
            </Button>

            <Button
              className="h-[40px]"
              loading={exportBalanceLoading}
              onClick={exportCustomerBalance}
              icon={<CloudDownloadIcon />}
            >
              {t("customersBalance")}
            </Button>
          </IUProtected>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-4 xl:grid-cols-6 gap-[24px]">
        <IUProtected permissions={["ANALYTICS-CUSTOMERS-overview"]}>
          <>
            <StatBox
              title={t("totalCustomers")}
              value={stats.total_customers}
            />
            <StatBox
              title={t("totalRegistered")}
              value={stats.total_registered}
            />
            <StatBox title={t("totalUsers")} value={stats.total_users} />
          </>
        </IUProtected>

        <IUProtected permissions={["ANALYTICS-CUSTOMERS-balance"]}>
          <>
            <StatBox
              title={t("balanceSummary")}
              value={stats.total_balance}
              copyable
            />
            <StatBox
              title={t("mixedBalance")}
              value={stats.total_mixed_balance}
              copyable
            />
            <StatBox
              title={t("creditBalance")}
              value={stats.credit_balance?.toFixed(2)}
              copyable
            />
          </>
        </IUProtected>

        <IUProtected permissions={["ANALYTICS-CUSTOMERS-behavior"]}>
          <>
            <StatBox
              title={t("avgTimeToFirstOrder")}
              value={
                stats.first_order_avg_time_diff_sec
                  ? `${Math.floor(
                      stats.first_order_avg_time_diff_sec / 86400
                    )} ${t("days")}`
                  : "-"
              }
            />
            <StatBox title={t("bounceRate")} value={stats.bounce_rate} />
            <StatBox title={t("churnRate")} value={stats.churn_rate} />
            <StatBox title={t("retentionRate")} value={stats.retention_rate} />
          </>
        </IUProtected>

        <IUProtected permissions={["ANALYTICS-CUSTOMERS-performance"]}>
          <>
            <StatBox
              title={t("conversionRate")}
              value={stats.conversion_rate}
            />
            <StatBox title={t("avgOrderValue")} value={stats.avg_order_price} />
            <StatBox title={t("totalRevenue")} value={stats.total_revenue} />
          </>
        </IUProtected>
      </div>

      <IUProtected permissions={["ANALYTICS-INDUSTRY-revenue"]}>
        <IndustryRevenue
          loading={loadingRevenue}
          revenue={revenue}
          month={month}
          year={year}
          setMonth={setMonth}
          setYear={setYear}
        />
      </IUProtected>

      <IUProtected permissions={["ANALYTICS-INDUSTRY-stats"]}>
        <IndustryStats loading={loadingStats} stats={industryStats} />
      </IUProtected>

      <IUProtected permissions={["ANALYTICS-INDUSTRY-conversions"]}>
        <IndustryConversions
          loading={loadingStats}
          conversions={industryConversions}
        />
      </IUProtected>
    </>
  );
}

const StatBox = ({
  title,
  value,
  copyable,
}: {
  title: string;
  value?: number | string;
  copyable?: boolean;
}) => (
  <div className="px-[32px] py-[24px] bg-white rounded-[8px] relative">
    <Statistic
      title={
        <div className="flex gap-2 items-center">
          <span className="whitespace-nowrap">{title}</span>
          {copyable && (
            <CopyIcon
              className="stroke-[0.5px] h-[12px] w-[12px] stroke-[#475467] hover:opacity-60 cursor-pointer"
              onClick={() => copy(value?.toString() || "")}
            />
          )}
        </div>
      }
      value={value ?? "-"}
    />
  </div>
);

const IndustryRevenue = ({
  loading,
  revenue,
  month,
  year,
  setMonth,
  setYear,
}: any) => {
  const t = useTranslations("AdminDashboard");
  return (
    <div className="mt-8 bg-white rounded-[8px] p-[24px]">
      <div className="flex justify-between items-center">
        <div className="text-[20px] font-medium">
          {t("industryRevenueTitle")}
        </div>
        <div className="flex gap-4">
          <Select
            placeholder={t("selectYear")}
            options={years}
            className="w-[160px]"
            value={year}
            onChange={(v) => setYear(v)}
            allowClear
          />
          <Select
            placeholder={t("selectMonth")}
            options={months}
            className="w-[160px]"
            value={month}
            onChange={(v) => setMonth(v)}
            allowClear
          />
        </div>
      </div>
      <Show IF={loading}>
        <div className="py-[80px] flex justify-center">
          <Spinner />
        </div>
      </Show>
      <Show IF={!loading}>
        <table className="mt-6 w-full border-collapse border border-gray-100">
          <thead>
            <tr className="bg-gray-100">
              {["Industry", "Backlink", "Linkpackage", "Forenlink"].map(
                (key) => (
                  <th
                    key={key}
                    className="border border-gray-100 px-4 py-2 text-left"
                  >
                    {key}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {revenue.map((item: TIndustryRevenue, i: number) => (
              <tr key={i} className="border border-gray-100">
                <td className="border px-4 py-2">{item.INDUSTRY}</td>
                <td className="border px-4 py-2">
                  {formatNumber(item.BACKLINK, "en")} €
                </td>
                <td className="border px-4 py-2">
                  {formatNumber(item.LINKPACKAGE, "en")} €
                </td>
                <td className="border px-4 py-2">
                  {formatNumber(item.FORENLINK, "en")} €
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Show>
    </div>
  );
};

const IndustryStats = ({ loading, stats }: any) => {
  const t = useTranslations("AdminDashboard");
  return (
    <div className="mt-6 bg-white rounded-[8px] p-[24px]">
      <div className="text-[20px] font-medium mb-4">
        {t("industryStatsTitle")}
      </div>
      <Show IF={loading}>
        <div className="py-[80px] flex justify-center">
          <Spinner />
        </div>
      </Show>
      <Show IF={!loading}>
        <table className="w-full border-collapse border border-gray-100">
          <thead>
            <tr className="bg-gray-100">
              {[
                "Industry",
                "LTV (€)",
                "Customers",
                "Bounce Rate (%)",
                "Conversion Rate (%)",
                "Avg. First Order Time (days)",
                "Avg. Order Value (€)",
              ].map((h) => (
                <th
                  key={h}
                  className="border border-gray-100 px-4 py-2 text-left"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stats.map((s: TIndustryWiseStats, i: number) => (
              <tr key={i} className="border border-gray-100">
                <td className="px-4 py-2">{s.INDUSTRY}</td>
                <td className="px-4 py-2">{formatNumber(s.LTV, "en")} €</td>
                <td className="px-4 py-2">{formatNumber(s.CUSTOMERS, "en")}</td>
                <td className="px-4 py-2">{s.BOUNCE_RATE} %</td>
                <td className="px-4 py-2">{s.CONVERSION_RATE} %</td>
                <td className="px-4 py-2">
                  {Math.floor(s.AVG_FIRST_ORDER_TIME / 86400)} {t("days")}
                </td>
                <td className="px-4 py-2">{s.AVG_ORDER_PRICE} €</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Show>
    </div>
  );
};

const IndustryConversions = ({ loading, conversions }: any) => {
  const t = useTranslations("AdminDashboard");
  return (
    <div className="mt-6 bg-white rounded-[8px] p-[24px]">
      <div className="text-[20px] font-medium mb-4">
        {t("industryConversionsTitle")}
      </div>
      <Show IF={loading}>
        <div className="py-[80px] flex justify-center">
          <Spinner />
        </div>
      </Show>
      <Show IF={!loading}>
        <table className="w-full border-collapse border border-gray-100">
          <thead>
            <tr className="bg-gray-100">
              {[
                "Industry",
                "Overall Conversion Rate (%)",
                "Backlink Conversion Rate (%)",
                "Forenlink Conversion Rate (%)",
                "Linkpackage Conversion Rate (%)",
              ].map((h) => (
                <th
                  key={h}
                  className="border border-gray-100 px-4 py-2 text-left"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {conversions.map((c: TIndustryWiseConversions, i: number) => (
              <tr key={i} className="border border-gray-100">
                <td className="px-4 py-2">{c.INDUSTRY}</td>
                <td className="px-4 py-2">{c.OVERALL_CONVERSION_RATE} %</td>
                <td className="px-4 py-2">{c.BACKLINK_CONVERSION_RATE} %</td>
                <td className="px-4 py-2">{c.FORENLINK_CONVERSION_RATE} %</td>
                <td className="px-4 py-2">
                  {c.LINK_PACKAGE_CONVERSION_RATE} %
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Show>
    </div>
  );
};

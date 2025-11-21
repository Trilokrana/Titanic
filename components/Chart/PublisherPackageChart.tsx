import { formatNumber } from "@/utils/functions";
import React from "react";
import ApexCharts from "react-apexcharts";
export default function PublisherPackageChart({
  TOTAL_TRANSACTION_AMOUNT,
  TOTAL_TRANSACTION_COUNT,
  AMOUNT,
  QUANTITY,
  TYPE,
}: {
  TOTAL_TRANSACTION_AMOUNT: number;
  TOTAL_TRANSACTION_COUNT: number;
  AMOUNT: number | null;
  QUANTITY: number | null;
  TYPE: "amount" | "quantity";
  height?: number;
}) {
  console.log({
    TOTAL_TRANSACTION_AMOUNT,
    TOTAL_TRANSACTION_COUNT,
    AMOUNT,
    QUANTITY,
    TYPE,
  });
  let pieData: number[] = [];
  if (TYPE === "amount" && AMOUNT !== null) {
    const used = Math.max(0, Math.min(TOTAL_TRANSACTION_AMOUNT, AMOUNT));
    const remaining = Math.max(0, AMOUNT - used);
    pieData = [used, remaining];
  } else if (TYPE === "quantity" && QUANTITY !== null) {
    const used = Math.max(0, Math.min(TOTAL_TRANSACTION_COUNT, QUANTITY));
    const remaining = Math.max(0, QUANTITY - used);
    pieData = [used, remaining];
  }
  console.log({ pieData });
  const chartOptions = {
    chart: {
      type: "pie" as const,
      width: "100%",
    },
    labels: ["Used", "Remaining"],
    legend: {
      show: true,
      position: "bottom" as const,
      onItemHover: {
        highlightDataSeries: false,
      },
    },
    dataLabels: {
      enabled: true,
      formatter: function (val: number, opts: any) {
        console.log("XXX", opts.w.globals.series[opts.seriesIndex]);
        return formatNumber(opts.w.globals.series[opts.seriesIndex], "en");
      },
      style: {
        fontSize: "14px",
        fontWeight: "bold",
      },
    },
    tooltip: {
      y: {
        formatter: function (val: number) {
          return formatNumber(val, "en");
        },
      },
    },
    colors: ["#0080FF", "#22C55E"], // blue for Used, green for Remaining
  };
  return (
    <div className="w-full px-[10px]">
      {(TYPE === "amount" && AMOUNT !== null) ||
      (TYPE === "quantity" && QUANTITY !== null) ? (
        <ApexCharts
          options={chartOptions}
          series={pieData}
          type="pie"
          width={"100%"}
          height={"300px"}
        />
      ) : (
        <div className="text-center text-gray-400 py-8">
          Pie chart only available for TYPE = 'amount' or 'quantity'
        </div>
      )}
    </div>
  );
}

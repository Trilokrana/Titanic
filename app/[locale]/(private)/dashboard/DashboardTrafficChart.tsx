import { ITrafficData } from "@/types/product";
import { formatNumber } from "@/utils/functions";
import moment from "moment";
import React from "react";
import ApexCharts from "react-apexcharts";

export default function DashboardTrafficChart({
  data,
  darkMode = false,
  height = 220,
}: {
  data: ITrafficData[];
  darkMode?: boolean;
  height?: number;
}) {
  const chartOptions = {
    chart: {
      type: "area",
      width: "100%",
      parentHeightOffset: 0,
      zoom: {
        enabled: false,
      },
      toolbar: {
        show: false, // Hides the download option button
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: "smooth",
      width: 2, // Set stroke width to 2 px
      colors: [darkMode ? "#FFFFFF" : "#0080FF"], // Set the line color to #0080FF
    },
    fill: {
      type: "gradient",
      gradient: {
        colorStops: [
          {
            offset: 0,
            color: darkMode ? "#FFFFFF" : "#0080FF",
            opacity: 0.1,
          },
          {
            offset: 100,
            color: darkMode ? "#FFFFFF" : "#0080FF",
            opacity: 0, // Completely fade out at the edge
          },
        ],
      },
    },
    xaxis: {
      type: "category",
      labels: {
        show: false,
        style: {
          fontSize: "10px",
          colors: darkMode ? "#FFFFFFBF" : "#475467BF",
        },
      },
      axisBorder: {
        show: false, // Hides the x-axis line above the labels
      },
      axisTicks: {
        show: false, // Hides the small vertical ticks/lines on the x-axis
      },
      // range: 12,
      crosshairs: {
        show: true,
        width: 1,
        position: "back",
        opacity: 0.9,
        stroke: {
          color: darkMode ? "#FFFFFF" : "#0080FF",
          dashArray: 4,
        },
      },
      tooltip: {
        enabled: false,
        style: {
          background: darkMode ? "#000000" : "#ffffff",
        },
        // offsetY: 5, // Adjust the Y position of the tooltip for the label
      },
    },
    yaxis: {
      opposite: true,
      show: false,
      min: 0,
      tickAmount: 4,
      // axisTicks: {
      //   show: false, // Hides the small vertical ticks/lines on the x-axis
      // },
    },
    grid: {
      borderColor: darkMode ? "#2D2D2D" : "#F2F4F7",
      strokeDashArray: 1, // Solid lines, change to a higher number for dashed lines
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
      padding: {
        left: 0,
        right: 0,
        top: -50,
        bottom: 0,
      },
    },
    legend: {
      show: false,
    },
    tooltip: {
      custom: function ({
        series,
        seriesIndex,
        dataPointIndex,
        w,
      }: {
        series: number[][];
        seriesIndex: number;
        dataPointIndex: number;
        w: any;
      }) {
        const data = series[seriesIndex][dataPointIndex];
        const label = w.globals.labels[dataPointIndex];
        return `
        <div style="position: relative; text-align: center; background: ${
          darkMode ? "#FFFFFF" : "#0080FF"
        }; color: ${
          darkMode ? "#000000" : "#ffffff"
        }; padding: 5px 10px; border-radius: 5px;font-weight:600;">
          <div style="position: absolute; top: -8px; left: 50%; transform: translateX(-50%); width: 0; height: 0; border-left: 6px solid transparent; border-right: 6px solid transparent; border-bottom: 8px solid ${
            darkMode ? "#FFFFFF" : "#0080FF"
          };"></div>
          ${formatNumber(data, "en")}
        </div>`;
      },
      x: {
        show: false, // Disable the default x-axis tooltip
      },
      marker: {
        show: false, // Disable the default marker
      },
      theme: darkMode ? "dark" : "light",
    },
    markers: {
      size: 0, // Remove default markers on the line
      hover: {
        size: 5,
      },
    },
  };
  return (
    <div className="w-full">
      <ApexCharts
        // @ts-ignore
        options={{
          ...chartOptions,
          //   labels: data
          //     // @ts-ignore
          //     .sort((a, b) => new Date(a.DATE) - new Date(b.DATE))
          //     .map((i) => {
          //       return moment(i.DATE).format("MMM");
          //     }),
          labels: [],
        }}
        series={[
          {
            name: "Traffic",
            data: data
              // @ts-ignore
              .sort((a, b) => new Date(a.DATE) - new Date(b.DATE))
              .map((i) => i.TRAFFIC),
          },
        ]}
        type="area"
        width="100%"
        height={height}
      />
    </div>
  );
}

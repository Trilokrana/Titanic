import Axios from "@/utils/axios";
import { Checkbox, Divider, message, ModalProps } from "antd";
import React, { useEffect, useState } from "react";
import CustomModal from "@/components/Customized/CustomModal";
// @ts-ignore
import { parse } from "json2csv";

const COLUMNS = [
  {
    label: "ID",
    value: "ID",
    checked: false,
  },
  {
    label: "Domain",
    value: "DOMAIN",
    checked: false,
  },
  {
    label: "Price",
    value: "PRICE",
    checked: false,
  },
  {
    label: "EK",
    value: "EK",
    checked: false,
  },
  {
    label: "Traffic",
    value: "TRAFFIC",
    checked: false,
  },
  {
    label: "Language",
    value: "LANGUAGE",
    checked: false,
  },
  {
    label: "Country",
    value: "COUNTRY",
    checked: false,
  },
  {
    label: "DR",
    value: "DR",
    checked: false,
  },
  {
    label: "DA",
    value: "DA",
    checked: false,
  },
  {
    label: "SI",
    value: "SI",
    checked: false,
  },
  {
    label: "Categories",
    value: "NEW_CATEGORIES",
    checked: false,
  },
  {
    label: "Tags",
    value: "NEW_TAGS",
    checked: false,
  },
  {
    label: "Highest Country Traffic",
    value: "HIGHEST_COUNTRY_TRAFFIC",
    checked: false,
  },
  {
    label: "Price Traffic Ratio",
    value: "PRICE_TRAFFIC_RATIO",
    checked: false,
  },
  {
    label: "Traffic History Trend",
    value: "TRAFFIC_HISTORY_TREND",
    checked: false,
  },
  {
    label: "Explicit Content",
    value: "EXPLICIT_CONTENT_TEMP",
    checked: false,
  },
  {
    label: "Explicit Subjects",
    value: "EXPLICIT_SUBJECTS_TEMP",
    checked: false,
  },
  {
    label: "Explicit Price",
    value: "EXPLICIT_PRICE",
    checked: false,
  },
  {
    label: "Orders Count",
    value: "ORDERS_COUNT",
    checked: false,
  },
  {
    label: "Prime",
    value: "IS_PRIME",
    checked: false,
  },

  // Hidden by default
  {
    label: "Index",
    value: "INDEX",
    checked: false,
  },
  {
    label: "Prime Orders Count",
    value: "PRIME_ORDERS_COUNT",
    checked: false,
  },
  {
    label: "Explicit Orders Count",
    value: "EXPLICIT_ORDERS_COUNT",
    checked: false,
  },
  {
    label: "Overall Rating",
    value: "OVERALL_RATING",
    checked: false,
  },
  {
    label: "Discounted Now",
    value: "DISCOUNTED_NOW",
    checked: false,
  },
  {
    label: "Discounted Price",
    value: "DISCOUNTED_PRICE",
    checked: false,
  },
  {
    label: "3X Discount",
    value: "3X_DISCOUNT",
    checked: false,
  },
  {
    label: "6X Discount",
    value: "6X_DISCOUNT",
    checked: false,
  },
  {
    label: "Available",
    value: "AVAILABLE",
    checked: false,
  },
  {
    label: "TLD",
    value: "TLD",
    checked: false,
  },
  {
    label: "RD",
    value: "RD",
    checked: false,
  },
  {
    label: "AS",
    value: "AS",
    checked: false,
  },
  {
    label: "SS",
    value: "SS",
    checked: false,
  },
  {
    label: "LD",
    value: "LD",
    checked: false,
  },
  {
    label: "RL Ratio",
    value: "RL_RATIO",
    checked: false,
  },
  {
    label: "Keywords",
    value: "KEYWORDS",
    checked: false,
  },
  {
    label: "Added on",
    value: "CREATED_AT",
    checked: false,
  },
  {
    label: "Last updated on",
    value: "UPDATED_AT",
    checked: false,
  },
];

export default function ExportProductsModal({ ...props }: ModalProps) {
  const [columns, setColumns] = useState(COLUMNS);
  const [loading, setLoading] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [allVisibleSelected, setAllVisibleSelected] = useState(false);
  const [allHiddenSelected, setAllHiddenSelected] = useState(false);

  const handleCheck = (value: string) => {
    setColumns((prevColumns) =>
      prevColumns.map((column) =>
        column.value === value
          ? { ...column, checked: !column.checked }
          : column
      )
    );
  };

  const toggleVisibleSelectAll = (status: boolean) => {
    setColumns((prevColumns) =>
      prevColumns.map((column, index) => {
        if (index < 20) {
          return { ...column, checked: status };
        }
        return column;
      })
    );
  };

  const toggleHiddenSelectAll = (status: boolean) => {
    setColumns((prevColumns) =>
      prevColumns.map((column, index) => {
        if (index >= 20) {
          return { ...column, checked: status };
        }
        return column;
      })
    );
  };

  const generateCsv = (data: any) => {
    const csv = parse(data, { encoding: "utf-8" });

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "export.csv"; // Set the file name
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url); // Clean up

    message.success("CSV file downloaded successfully");
  }

  const handleDownload = async () => {
    const selectedCols = columns
      .filter((column) => column.checked)
      .map((column) => column.value);

      let offset = 0;
      let limit = 10000;
      let allData: any[] = [];

    try {
        setLoading(true);

        // Fetch the first batch to determine the total number of records
        const initialRes = await Axios.post("/api/admin/export-products", {
            columns: selectedCols,
            limit: limit,
            offset: offset,
        });

        if (initialRes.data.data.length === 0) {
            message.error("No data available to download");
            return;
        }

        allData = allData.concat(initialRes.data.data);
        const totalRecords = initialRes.data.totalRecords; 

        // Calculate the number of requests needed
        const totalRequests = Math.ceil(totalRecords / limit);

        const requests = [];
        for (let i = 1; i < totalRequests; i++) {
            requests.push(
                Axios.post("/api/admin/export-products", {
                    columns: selectedCols,
                    limit: limit,
                    offset: i * limit,
                })
            );
        }

        const responses = await Promise.all(requests);

        responses.forEach((response) => {
            allData = allData.concat(response.data.data);
        });

        generateCsv(allData);
    } catch (error: any) {
      console.log(error.message);
      message.error("Failed to download CSV");
    } finally {
      setLoading(false);
    }
  };

  const toggleShowMore = () => {
    setShowMore(!showMore);
  };

  useEffect(() => {
    const visibleColumns = columns.slice(0, 20);
    const hiddenColumns = columns.slice(20);

    setAllVisibleSelected(visibleColumns.every((col) => col.checked));
    setAllHiddenSelected(hiddenColumns.every((col) => col.checked));
  }, [columns]);

  return (
    <CustomModal
      {...props}
      title={false}
      width={600}
      okText={"Download"}
      onOk={handleDownload}
      okButtonProps={{
        loading: loading,
      }}
      maskClosable={false}
    >
      <div className="text-[#475467] text-18 font-semibold leading-[28px]">
        Export Products
      </div>

      <div className="mt-[14px] text-[#475467] text-14 leading-20">
        You can download products data by checking/unchecking the columns you
        need.
      </div>

      <Divider style={{ borderBlockColor: "#E4E7EC" }} />

      <div className="mb-4">
        <Checkbox
          checked={allVisibleSelected}
          onChange={() =>
            allVisibleSelected
              ? toggleVisibleSelectAll(false)
              : toggleVisibleSelectAll(true)
          }
        >
          <span className="font-bold">Select all</span>
        </Checkbox>
      </div>

      <div className="mb-[32px]">
        <ul
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "10px",
            listStyle: "none",
            padding: 0,
            margin: 0,
          }}
        >
          {columns.slice(0, 20).map((item, index) => (
            <li
              key={index}
              style={{
                display: "flex",
                alignItems: "center",
              }}
            >
              <Checkbox
                value={item.value}
                checked={item.checked}
                onChange={() => handleCheck(item.value)}
                style={{ flex: 1 }}
              >
                {item.label}
              </Checkbox>
            </li>
          ))}
        </ul>
      </div>

      <div className="mb-[32px]">
        <div
          className="mb-[32px] pl-[24px] text-blue-600 cursor-pointer"
          onClick={() => toggleShowMore()}
        >
          {showMore ? "Show less" : "Show more"}
        </div>

        {showMore && (
          <>
            <div className="mb-4">
              <Checkbox
                checked={allHiddenSelected}
                onChange={() =>
                  allHiddenSelected
                    ? toggleHiddenSelectAll(false)
                    : toggleHiddenSelectAll(true)
                }
              >
                <span className="font-bold">Select all</span>
              </Checkbox>
            </div>
            <ul
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "10px",
                listStyle: "none",
                padding: 0,
                margin: 0,
              }}
            >
              {columns.slice(20).map((item, index) => (
                <li
                  style={{
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <Checkbox
                    value={item.value}
                    checked={item.checked}
                    onChange={() => handleCheck(item.value)}
                    style={{ flex: 1 }}
                  >
                    {item.label}
                  </Checkbox>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </CustomModal>
  );
}

import Axios from "@/utils/axios";
import { message, ModalProps, Input, DatePicker } from "antd";
import React, { useEffect, useState } from "react";
import Modal from "../../Customized/Modal";
import moment from "moment";

const { RangePicker } = DatePicker;

export default function FetchBalanceTransactionsModal({ ...props }: ModalProps) {
  const [fetching, setFetching] = useState(false);
  const [dateRange, setDateRange] = useState<[string, string] | null>(null);

  const handleFetchData = async () => {
    try {
      setFetching(true);
      const res = await Axios.post(
        `/api/admin/export-balance-transactions`,
        {
          startDate: dateRange?.[0],
          endDate: dateRange?.[1],
        },
        {
          responseType: "blob", // Important for binary data
        }
      );

      // Create a download link for the CSV
      const csv = await res.data;
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "balance_transactions.csv"; // Set the file name
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url); // Clean up
      message.success("CSV file downloaded successfully");
    } catch (error: any) {
      console.log(error.message);
      message.error("Failed to download CSV");
    } finally {
      setFetching(false);
    }
  };

  // Disable future dates
  const disableFutureDates = (current: any) => {
    const minDate = moment("2023-12-21"); // Set minimum date
    return current && (current > moment().endOf("day") || current < minDate);
  };

  return (
    <Modal
      {...props}
      title="Fetch Balance Transactions"
      okButtonProps={{
        className: "bg-primary",
        loading: fetching,
      }}
      cancelButtonProps={{ disabled: fetching }}
      onOk={handleFetchData}
      okText="Fetch"
      cancelText="Cancel"
    >
      <div className="mb-[20px]">
        Select a date range to generate the transaction data. The balance transactions which
        are done withing this date range will be exported!
      </div>
      <RangePicker
        style={{ width: "100%" }}
        onChange={(dates, dateStrings) => {
          setDateRange(dateStrings as [string, string]);
        }}
        disabled={fetching}
        disabledDate={disableFutureDates} // Disable future dates
      />
    </Modal>
  );
}

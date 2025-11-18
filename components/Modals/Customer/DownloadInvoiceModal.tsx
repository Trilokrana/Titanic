import Axios from "@/utils/axios";
import { message, ModalProps, Input, DatePicker } from "antd";
import React, { useEffect, useState } from "react";
import Modal from "../../Customized/Modal";
import moment from "moment";
import useTranslation from "next-translate/useTranslation";

const { RangePicker } = DatePicker;

export default function DownloadInvoiceModal({ ...props }: ModalProps) {
  const { t } = useTranslation("global");
  const [fetching, setFetching] = useState(false);
  const [dateRange, setDateRange] = useState<[string, string] | null>(null);

  const handleDownload = async () => {
    try {
      setFetching(true);
      const res = await Axios.post(`/api/v2/customer/get-payment-session-ids`, {
        startDate: dateRange?.[0],
        endDate: dateRange?.[1],
      });

      if (res.data?.length === 0) {
        message.warning("No invoices found within the selected date range");
        return;
      }

      const sessionIds = res.data.map((item: any) => item.SESSION_ID);

      await Promise.all(
        sessionIds.map(async (sessionId: string) => {
          try {
            const response = await Axios.get(
              `/api/v2/orders/get-invoice-by-session-id?sessionId=${sessionId}&download=true`,
              {
                responseType: "blob",
              }
            );

            const blob = new Blob([response.data], {
              type: "application/pdf",
            });
            const url = window.URL.createObjectURL(blob);

            const a = document.createElement("a");
            a.href = url;
            a.download = `invoice-${sessionId}.pdf`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);

            window.URL.revokeObjectURL(url);
          } catch (error) {
            console.error(
              `Error downloading invoice for session ${sessionId}:`,
              error
            );
          }
        })
      );

      setDateRange(null);
      // @ts-ignore
      props.onCancel();
    } catch (error: any) {
      console.log(error.message);
      message.error("Failed to download invoices");
    } finally {
      setFetching(false);
    }
  };

  // Disable future dates
  const disableFutureDates = (current: any) => {
    const minDate = moment("2023-07-10"); // Set minimum date
    return current && (current > moment().endOf("day") || current < minDate);
  };

  return (
    <Modal
      {...props}
      title={t("Download Invoices")}
      okButtonProps={{
        className: "bg-primary",
        loading: fetching,
      }}
      cancelButtonProps={{ disabled: fetching }}
      onOk={handleDownload}
      okText={t("Download")}
      cancelText={t("Cancel")}
    >
      <div className="mb-[20px]">
        {t(
          "Select a date range to download the invoices. The payments which are done withing this date range will be downloaded!"
        )}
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

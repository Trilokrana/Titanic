"use client";

import Axios from "@/utils/axios";
//import { Spinner } from "flowbite-react"
import { Spin } from "antd";
import { useEffect, useState } from "react";
import InvoicesTable from "../Tables/InvoicesTable";
import Pagination from "../Customized/Pagination";
import { formatCommas } from "@/utils/functions";
import { useTranslations } from "next-intl";
import Input from "../Customized/Input";
import { SearchIcon } from "../Icons";
import Button from "../Customized/Button";
import { useMessage } from "@/hooks/useMessage";
import DownloadInvoiceModal from "../Modals/Customer/DownloadInvoiceModal";

export default function InvoicesView() {
  const t = useTranslations("billing");
  const message = useMessage();

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [invoices, setInvoices] = useState([]);
  const [selectedInvoices, setSelectedInvoices] = useState([]);
  const [downloading, setDownLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  // pagination
  const [pageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [count, setCount] = useState(0);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const res = await Axios.post("/api/v2/customer/get-invoices", {
        page,
        pageSize,
        search: debouncedSearch,
      });
      const data = res.data.data?.map((invoice: any) => {
        return {
          ...invoice,
          PRODUCT: invoice.PRODUCT?.join(", "),
        };
      });
      console.log(data);
      setInvoices(data);
      setCount(res.data.count ?? 0);
      setPageCount(Math.ceil((res.data.count ?? 0) / pageSize) ?? 0);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
      setSelectedInvoices([]);
    }
  };

  const handleSearchChange = (e: any) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleBulkDownload = async () => {
    if (selectedInvoices.length === 0) {
      message.warning(t("Please select at least one invoice to download"));
      return;
    }

    try {
      setDownLoading(true);

      await Promise.all(
        selectedInvoices.map(async (sessionId, index) => {
          if (sessionId) {
            try {
              const response = await Axios.get(
                `/api/v2/orders/get-invoice-by-session-id?sessionId=${sessionId}&download=true`,
                {
                  responseType: "blob",
                },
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
                error,
              );
            }
          }
        }),
      );
    } finally {
      setDownLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [page, debouncedSearch]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);

    return () => clearTimeout(handler);
  }, [search]);

  useEffect(() => {
    console.log(selectedInvoices);
  }, [selectedInvoices]);

  return (
    <div>
      <DownloadInvoiceModal
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
      />
      <div className="flex h-[65px] items-center justify-between px-[24px]">
        <div className="text-16 font-semibold">{t("Invoices")}</div>
        <div className="flex items-center gap-4">
          <Input
            allowClear
            $height="40px"
            value={search}
            placeholder={t("Search by order ID")}
            onChange={handleSearchChange}
            className="px-[16px]"
            prefix={<SearchIcon className="h-[20px] w-[20px]" />}
          />
          <Button
            className="!h-[40px]"
            loading={downloading}
            disabled={downloading}
            onClick={() => setModalOpen(true)}
          >
            {t("Download by date")}
          </Button>
          <Button
            className="!h-[40px]"
            loading={downloading}
            disabled={downloading}
            onClick={handleBulkDownload}
          >
            {t("Bulk Download")}
          </Button>
        </div>
      </div>
      <div>
        {loading ? (
          <div className="flex h-[200px] items-center justify-center">
            <Spin />
          </div>
        ) : (
          <div className="relative">
            <div className="absolute top-0 z-[2] w-full">
              <hr className="border-outline-2 absolute -top-[1px] w-full" />
              <hr className="border-outline-2 absolute top-[48px] w-full" />
            </div>
            <div className="w-full max-w-[1380px] overflow-x-hidden">
              <InvoicesTable
                pageSize={pageSize}
                invoices={invoices}
                selectedInvoices={selectedInvoices}
                setSelectedInvoices={setSelectedInvoices}
              />
            </div>
          </div>
        )}

        <hr />
      </div>
      <div className="flex items-center justify-between px-7 py-6">
        <span>
          {count < pageSize ? count : pageSize} {t("of")} {formatCommas(count)}
        </span>

        <div className="flex items-center justify-end">
          <Pagination
            activePage={page}
            maxPages={pageCount}
            onPageChange={setPage}
          />
        </div>
      </div>
    </div>
  );
}

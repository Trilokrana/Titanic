"use client";

import { useEffect, useState } from "react";
import Input from "@/components/Customized/Input";
import { SearchIcon } from "@/components/Icons";
import { Spin, Tooltip, message } from "antd";
import moment from "moment";
import Axios from "@/utils/axios";
import { AUDIT_ACTIONS } from "@/data/audits";
import { useTranslations } from "next-intl";
import { Table } from "@/components/Customized/Table";

export default function AdminAuditLogsPage() {
  const t = useTranslations("AdminAuditLogs");

  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<any[]>([]);
  const [searchVal, setSearchVal] = useState("");

  const fetchLogs = async (search?: string) => {
    setLoading(true);
    try {
      const { data } = await Axios.post("/api/admin/audits/get", {
        search: search || "",
      });

      if (data?.success) {
        setLogs(data.data || []);
      } else {
        setLogs([]);
      }
    } catch (err: any) {
      message.error(
        err?.response?.data?.message || t("loadError"),
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchLogs(searchVal);
    }, 400);
    return () => clearTimeout(debounce);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchVal]);

  const getActionDescription = (log: any) => {
    const action = AUDIT_ACTIONS.find((a) => a.action === log.ACTION);
    if (action?.description_template) {
      try {
        return action.description_template({
          ...log,
          ...JSON.parse(log.METADATA),
        });
      } catch {
        return action.action.replaceAll("_", " ");
      }
    }
    return log.ACTION.replaceAll("_", " ");
  };

  //  table columns
  const tableColumns = [
    {
      title: t("tableDate"),
      key: "DATE",
      width: "20%",
      render: (_: any, log: any) => (
        <span>
          {moment(log.CREATED_AT).format("DD/MM/YYYY HH:mm A")}
        </span>
      ),
    },
    {
      title: t("tableModule"),
      key: "MODULE",
      width: "15%",
      render: (_: any, log: any) => <span>{log.MODULE}</span>,
    },
    {
      title: t("tableAction"),
      key: "ACTION",
      width: "20%",
      render: (_: any, log: any) => (
        <span
          className={`px-2 py-[3px] rounded-md text-[13px] font-medium ${log.ACTION.includes("DELETE")
              ? "bg-red-50 text-red-600"
              : log.ACTION.includes("CREATE")
                ? "bg-blue-50 text-blue-600"
                : log.ACTION.includes("UPDATE")
                  ? "bg-yellow-50 text-yellow-600"
                  : "bg-green-50 text-green-600"
            }`}
        >
          {log.ACTION}
        </span>
      ),
    },
    {
      title: t("tableUser"),
      key: "USER",
      width: "20%",
      render: (_: any, log: any) => (
        <span>{log.IU_EMAIL || "—"}</span>
      ),
    },
    {
      title: t("tableDescription"),
      key: "DESCRIPTION",
      width: "25%",
      render: (_: any, log: any) => {
        const description = getActionDescription(log);
        return (
          <Tooltip title={description}>
            <span className="max-w-[400px] truncate block">
              {description}
            </span>
          </Tooltip>
        );
      },
    },
  ];

  return (
    <>
      <div className="flex items-center justify-between">
        <div className="text-content text-22 xl:text-24 font-medium leading-[38px]">
          {t("title")}
        </div>
      </div>

      <div className="border-[#DEE8F4] border bg-white rounded-lg pb-5 mt-5">
        <div className="p-6">
          <Input
            allowClear
            value={searchVal}
            placeholder={t("searchPlaceholder")}
            onChange={(e) => setSearchVal(e.target.value)}
            className="!w-[260px] px-[16px]"
            prefix={<SearchIcon className="h-[20px] w-[20px]" />}
          />
        </div>

        {loading ? (
          <div className="h-[200px] flex justify-center items-center">
            <Spin />
          </div>
        ) : logs.length === 0 ? (
          <div className="h-[200px] flex justify-center items-center text-gray-500">
            {t("emptyState")}
          </div>
        ) : (
          <div className="relative pt-3">
            <div className="absolute w-full z-[2] top-0">
              <hr className="w-full absolute -top-[1px]" />
              <hr className="w-full absolute top-[42px] border-outline-2" />
            </div>

            <div className="px-[15px]">
              <Table<any>
                columns={tableColumns}
                data={logs}
                rowKey={(record: any) => `${record.ID}-${record.CREATED_AT}`}
                loading={loading}
                scrollX={true}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
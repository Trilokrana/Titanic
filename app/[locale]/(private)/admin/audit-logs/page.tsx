"use client";

import { useEffect, useState } from "react";
import BasicMeta from "@/components/Others/BasicMeta";
import Input from "@/components/Customized/Input";
import { SearchIcon } from "@/components/Icons";
import { Table } from "flowbite-react";
import {
  HeadCell,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@/components/Customized/Table";
import { Spin, Tooltip, message } from "antd";
import moment from "moment";
import Axios from "@/utils/axios";
import { AUDIT_ACTIONS } from "@/data/audits";
import { useTranslations } from "next-intl";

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

  const columns = [
    t("tableDate"),
    t("tableModule"),
    t("tableAction"),
    t("tableUser"),
    t("tableDescription"),
  ];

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

  return (
    <>
      <BasicMeta title={t("metaTitle")} />

      {/* --- Header --- */}
      <div className="flex items-center justify-between">
        <div className="text-content text-22 xl:text-24 font-medium leading-[38px]">
          {t("title")}
        </div>
      </div>

      {/* --- Search + Table --- */}
      <div className="border-[#DEE8F4] border bg-white rounded-lg pb-5 mt-5">
        <div className="p-6">
          <Input
            allowClear
            value={searchVal}
            placeholder={t("searchPlaceholder")}
            onChange={(e) => setSearchVal(e.target.value)}
            className="w-[260px] px-[16px]"
            prefix={<SearchIcon className="h-[20px] w-[20px]" />}
          />
        </div>

        {loading ? (
          <div className="h-[200px] flex justify-center items-center">
            <Spin />
          </div>
        ) : (
          <div className="relative">
            <div className="absolute w-full z-[2] top-0">
              <hr className="w-full absolute -top-[1px]" />
              <hr className="w-full absolute top-[42px] border-outline-2" />
            </div>

            <div className="px-[15px] overflow-y-hidden overflow-x-auto">
              <Table>
                <TableHead>
                  {columns.map((col) => (
                    <HeadCell
                      key={col}
                      className="bg-transparent normal-case h-[44px!important] text-[12px!important] font-[500!important]"
                      style={{ fontSize: 14 }}
                    >
                      <button className="h-[44px] flex items-center text-[12px!important] font-[500!important]">
                        {col}
                      </button>
                    </HeadCell>
                  ))}
                </TableHead>

                <TableBody>
                  {logs.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="text-center text-gray-500 py-6"
                      >
                        {t("emptyState")}
                      </TableCell>
                    </TableRow>
                  ) : (
                    logs.map((log, index) => {
                      const description = getActionDescription(log);
                      return (
                        <TableRow key={index} className="whitespace-nowrap">
                          <TableCell>
                            {moment(log.CREATED_AT).format(
                              "DD/MM/YYYY HH:mm A",
                            )}
                          </TableCell>
                          <TableCell>{log.MODULE}</TableCell>

                          <TableCell>
                            <span
                              className={`px-2 py-[3px] rounded-md text-[13px] font-medium ${
                                log.ACTION.includes("DELETE")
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
                          </TableCell>
                          <TableCell>{log.IU_EMAIL || "—"}</TableCell>

                          <TableCell className="max-w-[400px] truncate">
                            <Tooltip title={description}>
                              <span>{description}</span>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}



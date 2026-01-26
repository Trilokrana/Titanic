"use client";

import { Table } from "@/components/Customized/Table";
import { ITeamAuditLog } from "@/types/team";
import { useTranslations } from "next-intl";
import { EmptyIllustration } from "@/components/Customized/Illustrations";
import moment from "moment";

interface TeamAuditLogsTableProps {
  logs: ITeamAuditLog[];
  loading?: boolean;
}

export default function TeamAuditLogsTable({
  logs,
  loading = false,
}: TeamAuditLogsTableProps) {
  const t = useTranslations("Team");

  const columns = [
    {
      title: t("tableAuditLogs.date"),
      dataIndex: "CREATED_AT",
      key: "CREATED_AT",
      render: (_: any, log: ITeamAuditLog) => (
        <span className="text-14 text-content">
          {moment(log.CREATED_AT).format("DD.MM.YYYY HH:mm")}
        </span>
      ),
    },
    {
      title: t("tableAuditLogs.module"),
      dataIndex: "MODULE",
      key: "MODULE",
      render: (_: any, log: ITeamAuditLog) => (
        <span className="text-14 text-content">{log.MODULE || "-"}</span>
      ),
    },
    {
      title: t("tableAuditLogs.action"),
      dataIndex: "ACTION",
      key: "ACTION",
      render: (_: any, log: ITeamAuditLog) => (
        <span className="text-14 text-content">{log.ACTION || "-"}</span>
      ),
    },
    {
      title: t("tableAuditLogs.project"),
      dataIndex: "PROJECT",
      key: "PROJECT",
      render: (_: any, log: ITeamAuditLog) => (
        <span className="text-14 text-content">{log.PROJECT || "-"}</span>
      ),
    },
    {
      title: t("tableAuditLogs.member"),
      dataIndex: "TM_EMAIL",
      key: "TM_EMAIL",
      render: (_: any, log: ITeamAuditLog) => (
        <span className="text-14 text-content">{log.TM_EMAIL || "-"}</span>
      ),
    },
    {
      title: t("tableAuditLogs.label"),
      dataIndex: "RELEVANT_LABEL",
      key: "RELEVANT_LABEL",
      render: (_: any, log: ITeamAuditLog) => (
        <span className="text-14 text-content">
          {log.RELEVANT_LABEL || "-"}
        </span>
      ),
    },
  ];

  if (!loading && logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <EmptyIllustration />
        <div className="text-primary text-20 font-semibold mt-5">
          {t("emptyAuditLogs.title")}
        </div>
        <div className="mt-3 text-gray-600 text-14 font-normal max-w-[480px] text-center">
          {t("emptyAuditLogs.description")}
        </div>
      </div>
    );
  }

  return (
    <div className="px-[15px]">
      <Table<ITeamAuditLog>
        columns={columns}
        data={logs}
        rowKey="ID"
        loading={loading}
        scrollX={true}
      />
    </div>
  );
}

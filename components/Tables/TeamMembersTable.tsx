"use client";

import { Table } from "@/components/Customized/Table";
import { ITeamMember } from "@/types/team";
import { Tooltip, Popover } from "antd";
import {
  PencilSquareIcon,
  TrashIcon,
  EnvelopeIcon,
} from "@heroicons/react/24/outline";
import { useTranslations } from "next-intl";
import { EmptyIllustration } from "@/components/Customized/Illustrations";
import styled from "styled-components";

const StyledTableWrapper = styled.div`
  .ant-table-thead > tr > th {
    background: #f9fafb !important;
    border-bottom: 1px solid #eaecf0 !important;
  }

  .ant-table-tbody > tr:hover > td {
    background-color: #f5f8fa !important;
  }
`;

interface TeamMembersTableProps {
  members: ITeamMember[];
  loading?: boolean;
  onUpdate: (member: ITeamMember) => void;
  onDelete: (member: ITeamMember) => void;
  onResendInvite: (member: ITeamMember) => void;
}

export default function TeamMembersTable({
  members,
  loading = false,
  onUpdate,
  onDelete,
  onResendInvite,
}: TeamMembersTableProps) {
  const t = useTranslations("Team");

  const columns = [
    {
      title: t("tableMembers.id"),
      dataIndex: "ID",
      key: "ID",
      render: (_: any, member: ITeamMember) => (
        <span className="text-14 text-content font-medium whitespace-nowrap">
          {member.ID}
        </span>
      ),
    },
    {
      title: t("tableMembers.name"),
      dataIndex: "name",
      key: "name",
      render: (_: any, member: ITeamMember) => (
        <span className="text-14 text-content whitespace-nowrap">
          {member.FNAME && member.LNAME
            ? `${member.FNAME} ${member.LNAME}`
            : member.FNAME || member.LNAME || "-"}
        </span>
      ),
    },
    {
      title: t("tableMembers.email"),
      dataIndex: "EMAIL",
      key: "EMAIL",
      render: (_: any, member: ITeamMember) => (
        <span className="text-14 text-content">{member.EMAIL || "-"}</span>
      ),
    },
    {
      title: t("tableMembers.status"),
      dataIndex: "STATUS",
      key: "STATUS",
      render: (_: any, member: ITeamMember) => {
        const status = member.STATUS || "UNKNOWN";
        const statusColors: Record<string, string> = {
          ACTIVE: "bg-green-100 text-green-700",
          INVITED: "bg-yellow-100 text-yellow-700",
          INACTIVE: "bg-gray-100 text-gray-700",
        };
        return (
          <span
            className={`text-12 px-2 py-1 rounded-full font-medium ${
              statusColors[status] || "bg-gray-100 text-gray-700"
            }`}
          >
            {status}
          </span>
        );
      },
    },
    {
      title: t("tableMembers.role"),
      dataIndex: "ROLE",
      key: "ROLE",
      render: (_: any, member: ITeamMember) => {
        const role = member.ROLE || "-";
        const roleColors: Record<string, string> = {
          ADMIN: "bg-blue-100 text-blue-700",
          MANAGER: "bg-purple-100 text-purple-700",
          VIEWER: "bg-gray-100 text-gray-700",
        };
        return (
          <span
            className={`text-12 px-2 py-1 rounded-full font-medium ${
              roleColors[role] || "bg-gray-100 text-gray-700"
            }`}
          >
            {role}
          </span>
        );
      },
    },
    {
      title: t("tableMembers.projects"),
      dataIndex: "PROJECTS",
      key: "PROJECTS",
      render: (_: any, member: ITeamMember) => {
        // Check if member has PROJECTS field (might be returned by API)
        const projects = (member as any)?.PROJECTS || [];
        const hasProjects = Array.isArray(projects) && projects.length > 0;

        if (!hasProjects) {
          return <span className="text-14 text-content">-</span>;
        }

        const projectsList = (
          <div className="max-w-[300px]">
            <div className="text-12 font-medium text-gray-700 mb-2">
              {t("tableMembers.projectsList")} ({projects.length})
            </div>
            <div className="space-y-1 max-h-[200px] overflow-y-auto">
              {projects.map((project: string, index: number) => (
                <div
                  key={index}
                  className="text-12 text-gray-600 py-1 px-2 bg-gray-50 rounded"
                >
                  {project}
                </div>
              ))}
            </div>
          </div>
        );

        return (
          <Popover
            content={projectsList}
            placement="left"
            trigger="hover"
            overlayClassName="projects-popover"
          >
            <span className="text-14 text-content cursor-pointer hover:text-blue-600 transition-colors">
              {projects.length} {t("tableMembers.projectsCount")}
            </span>
          </Popover>
        );
      },
    },
    {
      title: t("tableMembers.actions"),
      key: "actions",
      render: (_: any, member: ITeamMember) => (
        <div className="flex gap-2">
          <Tooltip title={t("tableMembers.update")}>
            <button
              onClick={() => onUpdate(member)}
              className="w-[32px] h-[32px] rounded-lg flex justify-center items-center bg-transparent hover:bg-blue-50 text-[#475467] hover:text-blue-600 transition-colors"
            >
              <PencilSquareIcon className="h-[16px] w-[16px]" />
            </button>
          </Tooltip>
          {member.STATUS === "INVITED" && (
            <Tooltip title={t("tableMembers.resendInvite")}>
              <button
                onClick={() => onResendInvite(member)}
                className="w-[32px] h-[32px] rounded-lg flex justify-center items-center bg-transparent hover:bg-purple-50 text-[#475467] hover:text-purple-600 transition-colors"
              >
                <EnvelopeIcon className="h-[16px] w-[16px]" />
              </button>
            </Tooltip>
          )}
          <Tooltip title={t("tableMembers.delete")}>
            <button
              onClick={() => onDelete(member)}
              className="w-[32px] h-[32px] rounded-lg flex justify-center items-center bg-transparent hover:bg-red-50 text-[#475467] hover:text-red-600 transition-colors"
            >
              <TrashIcon className="h-[16px] w-[16px]" />
            </button>
          </Tooltip>
        </div>
      ),
    },
  ];

  if (!loading && members.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <EmptyIllustration />
        <div className="text-primary text-20 font-semibold mt-5">
          {t("emptyMembers.title")}
        </div>
        <div className="mt-3 text-gray-600 text-14 font-normal max-w-[480px] text-center">
          {t("emptyMembers.description")}
        </div>
      </div>
    );
  }

  return (
    <StyledTableWrapper className="px-[15px]">
      <Table<ITeamMember>
        columns={columns}
        data={members}
        rowKey="ID"
        loading={loading}
        scrollX={true}
      />
    </StyledTableWrapper>
  );
}

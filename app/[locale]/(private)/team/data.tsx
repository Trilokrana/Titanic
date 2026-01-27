"use client";

import Button from "@/components/Customized/Button";
import { CheckIcon2 } from "@/components/Icons";
import { useTranslations } from "next-intl";
import { useState, useEffect } from "react";
import SetupTeamModal from "@/components/Modals/Others/SetupTeamModal";
import { useShared } from "@/context/SharedContext";
import { ITeamMember, ITeamAuditLog, ITeam } from "@/types/team";
import Axios from "@/utils/axios";
import { useMessage } from "@/hooks/useMessage";
import TeamMembersTable from "@/components/Tables/TeamMembersTable";
import TeamAuditLogsTable from "@/components/Tables/TeamAuditLogsTable";
import InviteTeamMemberModal from "@/components/Modals/Others/InviteTeamMemberModal";
import UpdateTeamMemberModal from "@/components/Modals/Others/UpdateTeamMemberModal";
import DeleteTeamMemberModal from "@/components/Modals/Others/DeleteTeamMemberModal";
import { Tabs, TabsProps, Spin } from "antd";
import styled from "styled-components";
import { UsersIcon } from "@heroicons/react/24/outline";
import { useRouter } from "@/i18n/routing";
import { hasRolePermission } from "@/utils/functions";

const CustomTabs = styled(Tabs)`
  width: 100%;

  & .ant-tabs-tab {
    font-size: 14px !important;
    font-weight: 500;
    color: #344054;
  }

  & .ant-tabs-ink-bar {
    background-color: #3466ca !important;
  }
`;

// Setup Page Component (shown when TEAM_ID is null)
const TeamSetupPage = ({ onSetupSuccess }: { onSetupSuccess: () => void }) => {
  const t = useTranslations("Team");
  const [setupModalOpen, setSetupModalOpen] = useState(false);

  const leftSideContent = [
    {
      title: t("leftSide1Title"),
      description: t("leftSide1Description"),
    },
    {
      title: t("leftSide2Title"),
      description: t("leftSide2Description"),
    },
    {
      title: t("leftSide3Title"),
      description: t("leftSide3Description"),
    },
  ];

  const rightSideContent = [
    {
      title: t("rightSide1Title"),
      description: t("rightSide1Description"),
    },
    {
      title: t("rightSide2Title"),
      description: t("rightSide2Description"),
    },
    {
      title: t("rightSide3Title"),
      description: t("rightSide3Description"),
    },
  ];

  return (
    <div
      className="min-h-screen rounded-lg"
      style={{
        background:
          "radial-gradient(47.4% 30.4% at 50% 30%, rgba(62, 79, 234, 0.12) 50.22%, rgba(62, 79, 234, 0) 75.96%)",
      }}
    >
      <div className="px-8 py-12">
        {/* Hero Section */}
        <div className="grid grid-cols-2 gap-4 rounded-t-2xl">
          {/* Left Side Content */}
          <div className="space-y-[24px]">
            <div className="flex items-center gap-4">
              <div className="rounded-[20px] h-[38px] bg-[#F5F8FA] max-w-fit px-[22px] py-[7px] font-medium text-[#2B456B] text-[14px] leading-[24px]">
                {t("badge")}
              </div>
            </div>
            <div className="space-y-[24px]">
              <h1 className="text-[#2B456B] font-medium text-[36px] leading-[120%] max-w-[515px]">
                {t("heroTitle")}
              </h1>
              <div>
                <ul className="space-y-2">
                  {leftSideContent.map((item, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckIcon2 className="w-[18px] stroke-[#3E4FEA]" />
                      <div className="flex flex-col gap-1">
                        <span className="text-[16px] leading-[24px] text-[#2B456B] font-medium -mt-[2px]">
                          {item.title}
                        </span>
                        <span className="text-[14px] leading-[20px] text-[#475467]">
                          {item.description}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button
                $color="#3E4FEA"
                className="!text-white !font-medium !border-none !py-[12px] !px-[16px] !text-[14px] !rounded-[42px] !h-[48px] !shadow-none"
                onClick={() => setSetupModalOpen(true)}
              >
                {t("ctaButton")}
              </Button>
            </div>
          </div>

          {/* Right Side Content */}
          <div className="grid grid-cols-1 gap-4 pt-[60px]">
            {rightSideContent.map((item, index) => (
              <div
                key={index}
                className="bg-white p-6 rounded-[20px] shadow-sm border border-outline-1"
              >
                <h3 className="text-[18px] font-semibold text-[#2B456B] mb-2">
                  {item.title}
                </h3>
                <p className="text-[14px] leading-[20px] text-[#475467]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <SetupTeamModal
        open={setupModalOpen}
        onCancel={() => setSetupModalOpen(false)}
        onSuccess={() => {
          setSetupModalOpen(false);
          onSetupSuccess();
        }}
      />
    </div>
  );
};

// Team Management Page Component (shown when TEAM_ID is not null)
const TeamManagementPage = ({ teamId }: { teamId: string }) => {
  const t = useTranslations("Team");
  const message = useMessage();
  const router = useRouter();
  const { customer, setCustomer } = useShared();
  const [team, setTeam] = useState<ITeam | null>(null);
  const [members, setMembers] = useState<ITeamMember[]>([]);
  const [auditLogs, setAuditLogs] = useState<ITeamAuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [membersLoading, setMembersLoading] = useState(false);
  const [auditLogsLoading, setAuditLogsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("members");
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<ITeamMember | null>(
    null
  );

  const fetchTeamData = async () => {
    try {
      setLoading(true);
      // Fetch team info and members
      const [teamRes, membersRes] = await Promise.all([
        Axios.post("/api/v2/teams/get-team", { teamId }),
        Axios.post("/api/v2/teams/get-members", { teamId }),
      ]);
      setTeam(teamRes.data);
      setMembers(membersRes.data || []);
    } catch (error: any) {
      message.error(
        error.response?.data?.message || error.message || t("fetchError")
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      setAuditLogsLoading(true);
      const { data } = await Axios.post("/api/v2/teams/get-audit-logs", {
        teamId,
      });
      setAuditLogs(data || []);
    } catch (error: any) {
      message.error(
        error.response?.data?.message || error.message || t("fetchError")
      );
    } finally {
      setAuditLogsLoading(false);
    }
  };

  useEffect(() => {
    if (teamId) {
      fetchTeamData();
    }
  }, [teamId]);

  useEffect(() => {
    if (activeTab === "auditLogs" && teamId) {
      fetchAuditLogs();
    }
  }, [activeTab, teamId]);

  const handleUpdate = (member: ITeamMember) => {
    // Admin can't update to ADMIN role
    const currentUserRole = customer?.MEMBER_ROLE || customer?.ACTIVE_ORG_ROLE;
    if (
      currentUserRole?.toUpperCase() === "ADMIN" &&
      member.ROLE?.toUpperCase() === "ADMIN"
    ) {
      message.warning(t("cannotUpdateAdmin"));
      return;
    }
    setSelectedMember(member);
    setUpdateModalOpen(true);
  };

  const handleDelete = (member: ITeamMember) => {
    // Admin can't delete owner or admins
    const currentUserRole = customer?.MEMBER_ROLE || customer?.ACTIVE_ORG_ROLE;
    const memberRole = member.ROLE?.toUpperCase();
    const orgRole = customer?.ACTIVE_ORG_ROLE?.toUpperCase();

    if (currentUserRole?.toUpperCase() === "ADMIN") {
      if (
        orgRole === "OWNER" ||
        memberRole === "ADMIN" ||
        memberRole === "OWNER"
      ) {
        message.warning(t("cannotDeleteOwnerOrAdmin"));
        return;
      }
    }
    setSelectedMember(member);
    setDeleteModalOpen(true);
  };

  const handleResendInvite = async (member: ITeamMember) => {
    try {
      await Axios.post("/api/v2/teams/resend-invite", {
        teamId,
        memberId: member.ID,
      });
      message.success(t("resendInviteSuccess"));
    } catch (error: any) {
      message.error(
        error.response?.data?.message || error.message || t("resendInviteError")
      );
    }
  };

  const handleInvite = () => {
    // Admin can't invite admins
    const currentUserRole = customer?.MEMBER_ROLE || customer?.ACTIVE_ORG_ROLE;
    if (currentUserRole?.toUpperCase() === "ADMIN") {
      // This will be handled in the modal by filtering out ADMIN option
    }
    setInviteModalOpen(true);
  };

  const tabItems: TabsProps["items"] = [
    {
      key: "members",
      label: t("tabs.members"),
      children: (
        <TeamMembersTable
          members={members}
          loading={membersLoading}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
          onResendInvite={handleResendInvite}
        />
      ),
    },
    // {
    //   key: "auditLogs",
    //   label: t("tabs.auditLogs"),
    //   children: (
    //     <TeamAuditLogsTable logs={auditLogs} loading={auditLogsLoading} />
    //   ),
    // },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Greeting Card */}
      <div className="bg-white rounded-lg p-6 border border-outline-1">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-24 font-semibold text-[#2B456B] mb-2">
              {t("greeting.title")} {customer?.FNAME}!
            </h2>
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center gap-2">
                <UsersIcon className="h-5 w-5 text-[#475467]" />
                <span className="text-16 text-[#475467]">
                  <span className="font-semibold">{team?.NAME}</span>
                </span>
              </div>
              <div className="text-14 text-[#475467]">
                {members.length === 1
                  ? `${members.length} ${t("greeting.member")}`
                  : `${members.length} ${t("greeting.members")}`}
              </div>
            </div>
          </div>
          <Button
            $color="#3E4FEA"
            className="!text-white !font-medium !border-none !py-[12px] !px-[16px] !text-[14px] !rounded-[8px] !h-[40px] !shadow-none"
            onClick={handleInvite}
          >
            {t("greeting.inviteButton")}
          </Button>
        </div>
      </div>

      {/* Tabs Card */}
      <div className="bg-white rounded-lg border border-outline-1">
        <CustomTabs
          activeKey={activeTab}
          items={tabItems}
          onChange={setActiveTab}
          tabBarStyle={{ padding: "0 24px", height: 60 }}
        />
      </div>

      <InviteTeamMemberModal
        open={inviteModalOpen}
        teamId={teamId}
        onCancel={() => setInviteModalOpen(false)}
        onSuccess={() => {
          setInviteModalOpen(false);
          fetchTeamData();
        }}
      />

      <UpdateTeamMemberModal
        open={updateModalOpen}
        teamId={teamId}
        member={selectedMember}
        onCancel={() => {
          setUpdateModalOpen(false);
          setSelectedMember(null);
        }}
        onSuccess={() => {
          setUpdateModalOpen(false);
          setSelectedMember(null);
          fetchTeamData();
        }}
      />

      <DeleteTeamMemberModal
        open={deleteModalOpen}
        teamId={teamId}
        member={selectedMember}
        onCancel={() => {
          setDeleteModalOpen(false);
          setSelectedMember(null);
        }}
        onSuccess={() => {
          setDeleteModalOpen(false);
          setSelectedMember(null);
          fetchTeamData();
        }}
      />
    </div>
  );
};

// Main Component
export default function Team() {
  const { customer } = useShared();
  const router = useRouter();

  const handleSetupSuccess = () => {
    // Refresh customer data to get updated TEAM_ID
    router.refresh();
    // Force a page reload to get updated customer data
    window.location.reload();
  };

  // Check if customer has a team
  if (!customer?.TEAM_ID) {
    return <TeamSetupPage onSetupSuccess={handleSetupSuccess} />;
  }

  return <TeamManagementPage teamId={customer.TEAM_ID} />;
}

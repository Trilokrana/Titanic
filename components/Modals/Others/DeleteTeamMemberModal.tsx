"use client";

import Modal from "@/components/Customized/Modal";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { ModalProps } from "antd";
import { ITeamMember } from "@/types/team";
import Axios from "@/utils/axios";
import { useMessage } from "@/hooks/useMessage";

interface DeleteTeamMemberModalProps extends ModalProps {
  teamId: string;
  member: ITeamMember | null;
  onSuccess: () => void;
}

export default function DeleteTeamMemberModal({
  teamId,
  member,
  onSuccess,
  ...props
}: DeleteTeamMemberModalProps) {
  const t = useTranslations("Team");
  const message = useMessage();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!member) return;

    try {
      setLoading(true);
      await Axios.post("/api/v2/teams/delete-member", {
        teamId,
        memberId: member.ID,
      });
      message.success(t("deleteSuccess"));
      onSuccess();
      // @ts-ignore
      props.onCancel?.();
    } catch (error: any) {
      message.error(
        error.response?.data?.message || error.message || t("deleteError")
      );
    } finally {
      setLoading(false);
    }
  };

  const memberName =
    member?.FNAME && member?.LNAME
      ? `${member.FNAME} ${member.LNAME}`
      : member?.FNAME || member?.LNAME || member?.EMAIL || t("deleteModal.thisMember");

  return (
    <Modal
      {...props}
      title={t("deleteModal.title")}
      width={500}
      maskClosable={false}
      okText={t("deleteModal.confirm")}
      cancelText={t("cancel")}
      okButtonProps={{
        loading,
        danger: true,
      }}
      onOk={handleDelete}
    >
      <div className="py-4">
        <p className="text-14 text-content">
          {t("deleteModal.message", { name: memberName })}
        </p>
      </div>
    </Modal>
  );
}

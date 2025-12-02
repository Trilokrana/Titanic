"use client";

import Input from "@/components/Customized/Input";
import { SearchIcon } from "@/components/Icons";
import AdminPageLayout from "@/components/Layout/MainLayouts/AdminPageLayout";
import CreateIntAccModal from "@/components/Modals/Others/CreateIntAccModal";
import UpdateInternalUserModal from "@/components/Modals/Others/UpdateInternalUserModal";
import UpdatePermissionsModal from "@/components/Modals/Others/UpdatePermissionsModal";
import BasicMeta from "@/components/Others/BasicMeta";
import InternalAccountsTable from "@/components/Tables/InternalAccountsTable";
import { IInternalUser } from "@/types/internal-accounts";
import Axios from "@/utils/axios";
import { Button, Modal, Spin, message } from "antd";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

export default function AdminAccessPage() {
  const t = useTranslations("AdminAccess");

  const [loading, setLoading] = useState(true);
  const [showIntAccModal, setShowIntAccModal] = useState(false);
  const [searchVal, setSearchVal] = useState("");
  const [internalAccounts, setInternalAccounts] = useState<IInternalUser[]>([]);
  const [selectedUser, setSelectedUser] = useState<IInternalUser | null>(null);
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [updateUserModalOpen, setUpdateUserModalOpen] = useState(false);

  const toggleCreateIntAccModal = () => setShowIntAccModal(!showIntAccModal);

  const handleUpdatePermissions = (user: IInternalUser) => {
    setSelectedUser(user);
    setUpdateModalOpen(true);
  };

  const handleUpdateUser = (user: IInternalUser) => {
    setSelectedUser(user);
    setUpdateUserModalOpen(true);
  };

  const handleDelete = (acc: IInternalUser) => {
    Modal.confirm({
      title: t("confirmDeletionTitle"),
      content: t("confirmDeletionContent"),
      okText: t("confirm"),
      okType: "danger",
      onOk: async () => {
        try {
          const resp = await Axios.post(
            "/api/super-admin/delete-internal-account",
            {
              ID: acc.ID,
              UUID: acc.UUID,
            },
          );

          if (resp.data?.error) {
            message.error(t("somethingWentWrong"));
            return;
          }

          message.success(t("accountDeleted"));
          setLoading(true);
        } catch {
          message.error(t("somethingWentWrong"));
        }
      },
    });
  };

  const fetchIntAccounts = async () => {
    try {
      const resp = await Axios.post("/api/super-admin/get-internal-accounts");
      if (resp.data) {
        setInternalAccounts(resp.data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (loading) {
      fetchIntAccounts();
    }
  }, [loading]);

  const filteredAccounts = internalAccounts.filter(
    (i) =>
      i.EMAIL?.toLowerCase().includes(searchVal.toLowerCase()) ||
      i.FNAME?.toLowerCase().includes(searchVal.toLowerCase()) ||
      i.LNAME?.toLowerCase().includes(searchVal.toLowerCase()) ||
      i.ID?.toLowerCase().includes(searchVal.toLowerCase()),
  );

  return (
    <AdminPageLayout>
      <BasicMeta title={t("title")} />

      <div className="flex items-center justify-between">
        <div className="text-content text-22 xl:text-24 font-medium leading-[38px]">
          {t("manageAccess")}
        </div>

        <Button
          type="primary"
          style={{ backgroundColor: "#3e4fea" }}
          onClick={toggleCreateIntAccModal}
        >
          {t("createInternalAccount")}
        </Button>

        <CreateIntAccModal
          open={showIntAccModal}
          onCancel={toggleCreateIntAccModal}
          onCreate={() => setLoading(true)}
        />

        <UpdatePermissionsModal
          user={selectedUser}
          open={updateModalOpen}
          onClose={() => setUpdateModalOpen(false)}
          onUpdated={() => setLoading(true)}
        />

        <UpdateInternalUserModal
          user={selectedUser}
          open={updateUserModalOpen}
          onClose={() => setUpdateUserModalOpen(false)}
          onUpdated={() => setLoading(true)}
        />
      </div>

      <div className="border-[#DEE8F4] border bg-white rounded-lg pb-5 mt-5">
        <div className="p-6">
          <Input
            allowClear
            $height="40px"
            value={searchVal}
            placeholder={t("searchPlaceholder")}
            onChange={(e) => setSearchVal(e.target.value)}
            className="w-[210px] px-[16px]"
            prefix={<SearchIcon className="h-[20px] w-[20px]" />}
          />
        </div>

        {loading ? (
          <div className="h-[200px] w-full flex justify-center items-center">
            <Spin />
          </div>
        ) : (
          <div className="relative">
            <div className="absolute w-full z-[2] top-0">
              <hr className="w-full absolute -top-[1px]" />
              <hr className="w-full absolute top-[42px] border-outline-2" />
            </div>
            <InternalAccountsTable
              onDelete={handleDelete}
              data={filteredAccounts}
              onUpdatePermissions={handleUpdatePermissions}
              onUpdateUser={handleUpdateUser}
            />
          </div>
        )}
      </div>
    </AdminPageLayout>
  );
}

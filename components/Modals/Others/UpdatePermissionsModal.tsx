"use client";
import Button from "@/components/Customized/Button";
import Modal from "@/components/Customized/Modal";
import { Spin, Tree } from "antd";
import { useEffect, useState } from "react";
import Axios from "@/utils/axios";
import { IInternalUser } from "@/types/internal-accounts";
import { useMessage } from "@/hooks/useMessage";

interface UpdatePermissionsModalProps {
  user: IInternalUser | null;
  open: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

export default function UpdatePermissionsModal({
  user,
  open,
  onClose,
  onUpdated,
}: UpdatePermissionsModalProps) {
  const [loading, setLoading] = useState(false);
  const [permissionsTree, setPermissionsTree] = useState<any[]>([]);
  const [checkedKeys, setCheckedKeys] = useState<React.Key[]>([]);

  const message = useMessage();

  const normalizeLabel = (text: string) =>
    text
      ? text
          .replace(/_/g, " ")
          .toLowerCase()
          .replace(/\b\w/g, (c) => c.toUpperCase())
      : "";

  // Fetch all available permissions
  const fetchPermissions = async () => {
    setLoading(true);
    try {
      const res = await Axios.get("/api/super-admin/get-permissions");
      const rows = res.data?.data || [];
      const grouped = rows.reduce((acc: any, row: any) => {
        const { MODULE, SUBMODULE, ACTION } = row;
        if (!acc[MODULE]) acc[MODULE] = {};
        const sub = SUBMODULE || "__root__";
        if (!acc[MODULE][sub]) acc[MODULE][sub] = [];
        if (ACTION) acc[MODULE][sub].push(ACTION);
        return acc;
      }, {});

      const treeData = Object.keys(grouped).map((mod) => ({
        title: normalizeLabel(mod),
        key: mod,
        children: Object.keys(grouped[mod]).map((sub) => ({
          title: sub !== "__root__" ? normalizeLabel(sub) : "General",
          key: `${mod}-${sub}`,
          children: grouped[mod][sub].map((a: string) => ({
            title: normalizeLabel(a),
            key: `${mod}-${sub}-${a}`,
          })),
        })),
      }));

      setPermissionsTree(treeData);
    } catch {
      message.error("Failed to load permissions");
    } finally {
      setLoading(false);
    }
  };

  // Load user’s existing permissions when modal opens
  useEffect(() => {
    if (open && user) {
      fetchPermissions();
      setCheckedKeys(user.PERMISSIONS || []);
    }
  }, [open, user]);

  // Handle update submit
  const handleUpdate = async () => {
    try {
      setLoading(true);
      const res = await Axios.post("/api/super-admin/update-permissions", {
        USER_ID: user?.ID,
        PERMISSIONS: checkedKeys,
      });
      if (res.data?.error) throw new Error(res.data.error);
      message.success("Permissions updated successfully!");
      onUpdated();
      onClose();
    } catch (err: any) {
      message.error(err.message || "Failed to update permissions");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={false}
      title={`Update Permissions for ${user?.FNAME || ""} ${user?.LNAME || ""}`}
    >
      {loading ? (
        <div className="flex justify-center items-center my-8">
          <Spin />
        </div>
      ) : (
        <>
          <div className="max-h-[420px] overflow-y-auto border border-gray-200 rounded-lg p-3 bg-[#FAFBFC]">
            <Tree
              checkable
              showLine={{ showLeafIcon: false }}
              defaultExpandAll
              selectable={false}
              checkedKeys={checkedKeys}
              onCheck={(arr) => setCheckedKeys(arr as React.Key[])}
              treeData={permissionsTree}
            />
          </div>

          <div className="mt-6 flex gap-3">
            <Button
              $color="#F5F8FA"
              type="primary"
              className="flex-1 h-[48px] text-gray-700"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              $color="#1A73E8"
              type="primary"
              className="flex-1 h-[48px]"
              loading={loading}
              onClick={handleUpdate}
            >
              Save Changes
            </Button>
          </div>
        </>
      )}
    </Modal>
  );
}

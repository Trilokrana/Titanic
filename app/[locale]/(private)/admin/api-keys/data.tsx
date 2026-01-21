"use client";

import { useEffect, useState } from "react";
import Button from "@/components/Customized/Button";
import Input from "@/components/Customized/Input";
import Modal from "@/components/Customized/Modal";
import { SearchIcon, TrashIcon } from "@/components/Icons";
import { Checkbox, message, Tooltip, Popover, Spin, Select, App } from "antd";
import { PlusOutlined, CopyOutlined } from "@ant-design/icons";
import moment from "moment";
import Axios from "@/utils/axios";
import {
  HeadCell,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@/components/Customized/Table";
import { useTranslations } from "next-intl";
import { useMessage } from "@/hooks/useMessage";

interface ApiKey {
  ID: string;
  NAME: string;
  KEY: string;
  ENDPOINTS: {
    ENDPOINT: string;
  }[];
  CREATED_AT: string;
  CREATED_BY?: string;
}

interface EndpointGroup {
  title: string;
  endpoints: {
    id: string;
    name: string;
    description: string;
  }[];
}

export default function AdminApiKeysPage() {
  const t = useTranslations("AdminApiKeys");
  const { modal: AntModal } = App.useApp();
  const message = useMessage();
  const [loading, setLoading] = useState(true);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [searchVal, setSearchVal] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEndpointModal, setShowEndpointModal] = useState(false);
  const [keyName, setKeyName] = useState("");
  const [selectedEndpoints, setSelectedEndpoints] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);
  const [addingEndpoint, setAddingEndpoint] = useState(false);

  const [endpointGroups, setEndpointGroups] = useState<EndpointGroup[]>([]);
  const [newEndpointGroup, setNewEndpointGroup] = useState<string>("");
  const [newEndpointName, setNewEndpointName] = useState("");
  const [newEndpointDesc, setNewEndpointDesc] = useState("");
  const [isNewGroup, setIsNewGroup] = useState(false);

  const fetchKeys = async () => {
    setLoading(true);
    try {
      const { data } = await Axios.post("/api/admin/api-keys/get");
      setApiKeys(data?.length ? data : []);
    } catch {
      message.error(t("loadKeysError"));
    } finally {
      setLoading(false);
    }
  };

  const fetchEndpoints = async () => {
    try {
      const { data } = await Axios.post("/api/admin/api-keys/get-endpoints");
      setEndpointGroups(
        data?.data?.map((group: any) => ({
          title: group.group,
          endpoints: group.endpoints.map((ep: any) => ({
            id: ep.id,
            name: ep.endpoint,
            description: ep.desc,
          })),
        })) || []
      );
    } catch {
      message.error(t("loadEndpointsError"));
    }
  };

  const handleCreate = async () => {
    if (!keyName.trim()) {
      message.warning(t("enterKeyNameWarning"));
      return;
    }
    if (selectedEndpoints.length === 0) {
      message.warning(t("selectEndpointsWarning"));
      return;
    }
    setCreating(true);
    try {
      await Axios.post("/api/admin/api-keys/create", {
        NAME: keyName,
        ENDPOINTS: selectedEndpoints,
      });
      message.success(t("createSuccess"));
      fetchKeys();
      setShowCreateModal(false);
      setKeyName("");
      setSelectedEndpoints([]);
    } catch (err: any) {
      message.error(err?.response?.data?.message || t("createError"));
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (item: ApiKey) => {
    AntModal.confirm({
      title: t("confirmDeletionTitle"),
      content: t("confirmDeletionContent"),
      okText: t("delete"),
      okType: "danger",
      onOk: async () => {
        try {
          await Axios.post("/api/admin/api-keys/delete", { ID: item.ID });
          message.success(t("deleteSuccess"));
          setApiKeys((prev) => prev.filter((k) => k.ID !== item.ID));
        } catch {
          message.error(t("deleteError"));
        }
      },
    });
  };

  const handleAddEndpoint = async () => {
    if (!newEndpointName.trim() || !newEndpointDesc.trim()) {
      message.warning(t("endpointFieldsWarning"));
      return;
    }

    const groupName = newEndpointGroup.trim();
    if (!groupName) {
      message.warning(t("groupNameWarning"));
      return;
    }

    setAddingEndpoint(true);
    try {
      await Axios.post("/api/admin/api-keys/create-endpoint", {
        GROUP: groupName,
        ENDPOINT: newEndpointName.trim(),
        DESC: newEndpointDesc.trim(),
      });

      message.success(t("endpointCreateSuccess"));
      setShowEndpointModal(false);
      setNewEndpointName("");
      setNewEndpointDesc("");
      setNewEndpointGroup("");
      setIsNewGroup(false);
      fetchEndpoints();
    } catch (err: any) {
      message.error(err?.response?.data?.message || t("endpointCreateError"));
    } finally {
      setAddingEndpoint(false);
    }
  };

  useEffect(() => {
    fetchKeys();
    fetchEndpoints();
  }, []);

  const filteredData = apiKeys.filter(
    (k) =>
      k.NAME?.toLowerCase().includes(searchVal.toLowerCase()) ||
      k.KEY?.toLowerCase().includes(searchVal.toLowerCase())
  );

  const columns = [
    t("tableId"),
    t("tableDate"),
    t("tableName"),
    t("tableKey"),
    t("tableEndpoints"),
    t("tableCreatedBy"),
    "",
  ];

  return (
    <>
      {/* --- Header --- */}
      <div className="flex items-center justify-between">
        <div className="text-content text-22 xl:text-24 font-medium leading-[38px]">
          {t("pageTitle")}
        </div>

        <div className="flex items-center gap-3">
          <Button
            $color="#F0F4FF"
            type="primary"
            className="!text-[#3E4FEA]"
            onClick={() => setShowEndpointModal(true)}
          >
            {t("addEndpointButton")}
          </Button>

          <Button
            type="primary"
            onClick={() => setShowCreateModal(true)}
            className="!bg-[#3E4FEA] flex items-center gap-2"
          >
            <PlusOutlined /> {t("createApiKeyButton")}
          </Button>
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
            className="w-[240px]! px-[16px]"
            prefix={<SearchIcon className="h-[20px] w-[20px]" />}
          />
        </div>

        {loading ? (
          <div className="h-[200px] flex justify-center items-center">
            <Spin />
          </div>
        ) : (
          <div className="relative">
            <div className="absolute w-full z-[2] top-0 pointer-events-none">
              <hr className="w-full absolute -top-[1px]" />
            </div>
            <div className="overflow-y-hidden overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400 ">
                <TableHead className="border-b border-[#EAECF0]">
                  <tr>
                    {columns.map((col) => (
                      <HeadCell
                        key={col}
                        className="px-6 bg-transparent  h-[25px!important] text-[12px!important] font-[500!important]"
                        style={{ fontSize: 14 }}
                      >
                        <button className="text-left  h-[25px] flex items-center text-[14px]! font-[500!important]">
                          {col}
                        </button>
                      </HeadCell>
                    ))}
                  </tr>
                </TableHead>

                <TableBody>
                  {filteredData.map((item, index) => (
                    <TableRow
                      key={index}
                      className="whitespace-nowrap content-px-6 content-mx-6"
                    >
                      <TableCell>#{item.ID}</TableCell>
                      <TableCell>
                        {moment(item.CREATED_AT).format("DD.MM.YYYY")}
                      </TableCell>
                      <TableCell>{item.NAME}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-gray-700 ">
                            {item.KEY.slice(0, 6) +
                              "*****" +
                              item?.KEY?.slice(-5)}
                          </span>
                          <Tooltip title={t("copyKeyTooltip")}>
                            <CopyOutlined
                              onClick={() => {
                                navigator.clipboard.writeText(item.KEY);
                                message.success(t("copiedMessage"));
                              }}
                              className="cursor-pointer text-[#1677ff]"
                            />
                          </Tooltip>
                        </div>
                      </TableCell>
                      <TableCell>
                        {item.ENDPOINTS?.length ? (
                          <Popover
                            placement="rightTop"
                            title={t("allowedEndpointsTitle")}
                            trigger="click"
                            content={
                              <div className="max-h-[300px] overflow-y-auto min-w-[280px]">
                                {item.ENDPOINTS.map((ep) => (
                                  <div
                                    key={ep?.ENDPOINT}
                                    className="py-1 text-[13px] text-gray-700 border-b last:border-0"
                                  >
                                    {ep?.ENDPOINT}
                                  </div>
                                ))}
                              </div>
                            }
                          >
                            <button className=" underline">
                              {t("endpointsCountLabel", {
                                count: item.ENDPOINTS.length,
                              })}
                            </button>
                          </Popover>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>{item.CREATED_BY || "-"}</TableCell>
                      <TableCell>
                        <Tooltip title={t("deleteKeyTooltip")}>
                          <button
                            onClick={() => handleDelete(item)}
                            className="w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-red-50 text-red-600"
                          >
                            <TrashIcon className="h-[18px] w-[18px]" />
                          </button>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* --- Create API Key Modal --- */}
      <Modal
        open={showCreateModal}
        onCancel={() => setShowCreateModal(false)}
        footer={false}
        title={t("createModalTitle")}
      >
        <div className="text-[#475467]">
          <div className="text-16 font-semibold mb-1">
            {t("createModalSubtitle")}
          </div>
          <div className="text-14 text-gray-500 mb-5">
            {t("createModalDescription")}
          </div>

          <div className="mb-4">
            <label className="text-14 font-medium mb-1 block">
              {t("keyNameLabel")}
            </label>
            <Input
              placeholder={t("keyNamePlaceholder")}
              value={keyName}
              onChange={(e) => setKeyName(e.target.value)}
            />
          </div>

          <div className="mb-3 text-14 font-medium">
            {t("allowedEndpointsLabel")}
          </div>
          <div className="border border-[#EAECF0] rounded-lg p-3 max-h-[380px] overflow-y-auto bg-[#FAFBFC] space-y-4">
            {endpointGroups.map((group) => (
              <div key={group.title}>
                <div className="text-[15px] font-semibold text-gray-800 mb-2">
                  {group.title}
                </div>

                <div className="flex flex-col gap-2 ml-2">
                  {group.endpoints.map((ep) => {
                    const checked = selectedEndpoints.includes(ep.id);

                    return (
                      <Checkbox
                        key={ep.id}
                        checked={checked}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedEndpoints((prev) => [...prev, ep.id]);
                          } else {
                            setSelectedEndpoints((prev) =>
                              prev.filter((id) => id !== ep.id)
                            );
                          }
                        }}
                      >
                        <div className="flex flex-col">
                          <span className="font-medium text-[14px]">
                            {ep.name}
                          </span>
                          <span className="text-gray-500 text-[13px]">
                            {ep.description}
                          </span>
                        </div>
                      </Checkbox>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex gap-3">
            <Button
              $color="#F5F8FA"
              type="primary"
              className="flex-1 h-[48px] text-gray-700"
              onClick={() => setShowCreateModal(false)}
            >
              {t("cancelButton")}
            </Button>
            <Button
              htmlType="submit"
              loading={creating}
              $color="#3E4FEA"
              type="primary"
              className="flex-1 h-[48px]"
              onClick={handleCreate}
            >
              {t("createButton")}
            </Button>
          </div>
        </div>
      </Modal>

      {/* --- Add New Endpoint Modal --- */}
      <Modal
        open={showEndpointModal}
        onCancel={() => setShowEndpointModal(false)}
        footer={false}
        title={t("endpointModalTitle")}
      >
        <div className="text-[#475467]">
          <div className="text-16 font-semibold mb-1">
            {t("endpointModalSubtitle")}
          </div>
          <div className="text-14 text-gray-500 mb-5">
            {t("endpointModalDescription")}
          </div>

          <div className="mb-4">
            <label className="text-14 font-medium mb-1 block">
              {t("groupLabel")}
            </label>
            <Select
              className="w-full"
              placeholder={t("groupPlaceholder")}
              value={isNewGroup ? "new" : newEndpointGroup || undefined}
              onChange={(val) => {
                if (val === "new") {
                  setIsNewGroup(true);
                  setNewEndpointGroup("");
                } else {
                  setIsNewGroup(false);
                  setNewEndpointGroup(val);
                }
              }}
            >
              {endpointGroups.map((g) => (
                <Select.Option key={g.title} value={g.title}>
                  {g.title}
                </Select.Option>
              ))}
              <Select.Option value="new">
                {t("groupCreateNewOption")}
              </Select.Option>
            </Select>
          </div>

          {isNewGroup && (
            <div className="mb-4">
              <label className="text-14 font-medium mb-1 block">
                {t("newGroupLabel")}
              </label>
              <Input
                placeholder={t("newGroupPlaceholder")}
                value={newEndpointGroup}
                onChange={(e) => setNewEndpointGroup(e.target.value)}
              />
            </div>
          )}

          <div className="mb-4">
            <label className="text-14 font-medium mb-1 block">
              {t("endpointLabel")}
            </label>
            <Input
              placeholder={t("endpointPlaceholder")}
              value={newEndpointName}
              onChange={(e) => setNewEndpointName(e.target.value)}
            />
          </div>

          <div className="mb-4">
            <label className="text-14 font-medium mb-1 block">
              {t("endpointDescLabel")}
            </label>
            <Input.TextArea
              rows={3}
              placeholder={t("endpointDescPlaceholder")}
              value={newEndpointDesc}
              onChange={(e) => setNewEndpointDesc(e.target.value)}
            />
          </div>

          <div className="mt-5 flex gap-3">
            <Button
              $color="#F5F8FA"
              type="primary"
              className="flex-1 h-[48px] text-gray-700"
              onClick={() => setShowEndpointModal(false)}
            >
              {t("cancelButton")}
            </Button>
            <Button
              htmlType="submit"
              $color="#3E4FEA"
              type="primary"
              className="flex-1 h-[48px]"
              loading={addingEndpoint}
              onClick={handleAddEndpoint}
            >
              {t("addEndpointConfirmButton")}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
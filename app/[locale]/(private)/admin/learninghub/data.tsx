"use client";

import Button from "@/components/Customized/Button";
import Pagination from "@/components/Customized/Pagination";
import { PlusCircleIcon } from "@/components/Icons";
import AddLearningContentModal from "@/components/Modals/Others/AddLearningContentModal";
import IUProtected from "@/components/Others/IUProtected";
import Axios from "@/utils/axios";
import config from "@/utils/config";
import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { EyeIcon } from "@heroicons/react/24/outline";
import { App, Modal, message } from "antd";
import clsx from "clsx";
import Spinner from "@/components/Customized/Spinner";
import moment from "moment";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useMessage } from "@/hooks/useMessage";

interface IContent {
  ID: string;
  VIDEO_URL: string;
  THUMBNAIL_URL: string;
  TITLE?: string;
  DESCRIPTION?: string;
  CATEGORY?: string;
  IS_ACTIVE?: boolean;
  CLICKS?: number;
  CREATED_AT: string;
}

export default function AdminLearninghubPage() {
  const [addModalVisible, setAddModalVisible] = useState(false);
  const t = useTranslations("Admin");
  const { modal } = App.useApp();
  const message = useMessage();

  const [loading, setLoading] = useState(true);
  const [contents, setContents] = useState<IContent[]>([]);
  const [contentToEdit, setContentToEdit] = useState<IContent | null>(null);

  const [pageSize] = useState(100);
  const [page] = useState(1);
  const [pageCount] = useState(10);
  const [count] = useState(8);

  const toggleAddModal = () => {
    setContentToEdit(null);
    setAddModalVisible(!addModalVisible);
  };

  const handleContentDelete = (content: IContent) => {
    modal.confirm({
      title: "Confirm Content Delete",
      content: "Are you sure you want to delete this content?",
      okType: "danger",
      okText: "Delete",
      onOk: async () => {
        try {
          const res = await Axios.post(
            "/api/admin/learninghub/delete-content",
            content
          );
          if (res.data?.success) {
            message.success(t("Content deleted successfully!"));
            setContents((curr) => [
              ...curr.filter((item) => item.ID !== content.ID),
            ]);
          }
        } catch {
          message.error(t("Something went wrong!"));
        }
      },
    });
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await Axios.get("/api/admin/learninghub/get-contents");
      setContents(res.data?.data ?? []);
    } finally {
      setLoading(false);
    }
  };

  const handleOnAddContent = (data: IContent) => {
    setContents((prev) => {
      const index = prev.findIndex((content) => content.ID === data.ID);
      if (index !== -1) {
        const updatedContents = [...prev];
        updatedContents[index] = data;
        return updatedContents;
      }
      return [...prev, data];
    });
  };

  useEffect(() => {
    if (contentToEdit) setAddModalVisible(true);
  }, [contentToEdit]);

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <>
      <AddLearningContentModal
        open={addModalVisible}
        onCancel={toggleAddModal}
        contentToEdit={contentToEdit}
        onAddContent={handleOnAddContent}
      />

      <div className="flex justify-between items-center">
        <div className="text-content text-22 font-medium leading-[38px]">
          Learning Hub
        </div>

        <IUProtected permissions={["LEARNINGHUB-ALL-manage"]}>
          <div className="flex gap-3">
            <Button
              icon={<PlusCircleIcon className="stroke-content w-4" />}
              className="h-[40px] text-content! border-content opacity-60 hover:opacity-100"
              onClick={toggleAddModal}
            >
              Add content
            </Button>
          </div>
        </IUProtected>
      </div>

      <div className="border-[#DEE8F4] border bg-white rounded-lg pb-5 mt-5">
        <div className="p-6 flex items-center gap-6">
          <span className="font-medium text-22 leading-[28px]">
            Recently uploaded contents
          </span>
        </div>
        {loading ? (
          <div className="h-[200px] flex justify-center items-center">
            <Spinner />
          </div>
        ) : (
          <>
            <div className="p-6 min-h-[500px]">
              <div className="grid grid-cols-3 gap-6">
                {contents.map((item, index) => (
                  // eslint-disable-next-line react/no-array-index-key
                  <div
                    key={index}
                    className="bg-[#F9FAFB] border-[#EAECF0] border rounded-lg flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <Image
                        width={480}
                        height={360}
                        alt=""
                        className="rounded-t-lg"
                        src={`${config.supabaseUrl}/storage/v1/object/public/learninghub/thumbnails/${item.THUMBNAIL_URL}`}
                      />
                      <div className="text-sm px-2 text-semibold">
                        {item.TITLE}
                      </div>
                      <div className="text-gray-500 text-xs px-2">
                        {item.DESCRIPTION}
                      </div>
                    </div>
                    <div className="flex justify-between items-center p-2 gap-2">
                      <div className="flex items-center gap-3">
                        <div
                          className={clsx("w-2 h-2 rounded-full", {
                            "bg-green-500": item.IS_ACTIVE,
                            "bg-red-500": !item.IS_ACTIVE,
                          })}
                        ></div>
                        <div className="text-xs">
                          {moment(item.CREATED_AT).format("DD.MM.YYYY")}
                        </div>
                        <div className="flex gap-1">
                          <EyeIcon className="w-3" />
                          <span className="text-xs">{item.CLICKS}</span>
                        </div>
                      </div>
                      <IUProtected permissions={["LEARNINGHUB-ALL-manage"]}>
                        <div className="flex items-center gap-1">
                          <Button
                            icon={<EditOutlined />}
                            type="text"
                            onClick={() => setContentToEdit(item)}
                            size="small"
                          />
                          <Button
                            icon={<DeleteOutlined />}
                            type="text"
                            onClick={() => handleContentDelete(item)}
                            size="small"
                          />
                        </div>
                      </IUProtected>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}

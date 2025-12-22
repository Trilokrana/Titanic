"use client";

import Button from "@/components/Customized/Button";
import Pagination from "@/components/Customized/Pagination";
import {
  AlertCircleIcon,
  CheckMarkIcon,
  FileQuestionIcon,
  PlusCircleIcon,
} from "@/components/Icons";
import FetchTrafficModal from "@/components/Modals/Others/FetchTrafficModal";
import ImportProductsModal from "@/components/Modals/Others/ImportProductsModal";
import IUProtected from "@/components/Others/IUProtected";
import { IBatch } from "@/types/portfolio";
import Axios from "@/utils/axios";
import { formatCommas, formatNumber, truncate } from "@/utils/functions";
import {
  DeleteOutlined,
  HourglassOutlined,
  SyncOutlined,
} from "@ant-design/icons";
import { Modal, message } from "antd";
import { Spinner } from "flowbite-react";
import moment from "moment";
import { Link } from "@/i18n/routing";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

export default function AdminBatchesPage() {
  const t = useTranslations("AdminBatches");

  const [importModalVisible, setImportModalVisible] = useState(false);
  const [trafficModalVisible, setTrafficModalVisible] = useState(false);

  const [loading, setLoading] = useState(true);
  const [batches, setBatches] = useState<IBatch[]>([]);

  const [pageSize] = useState(100);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(10);
  const [count, setCount] = useState(8);

  const toggleImportModal = () => {
    setImportModalVisible(!importModalVisible);
  };

  const toggleTrafficModal = () => {
    setTrafficModalVisible(!trafficModalVisible);
  };

  const handleBatchDelete = (batch: IBatch) => async (e: any) => {
    e?.preventDefault();
    e?.stopPropagation();

    Modal.confirm({
      title: t("confirmDeleteTitle"),
      content: t("confirmDeleteContent", {
        title: batch.TITLE?.length ? `(${batch.TITLE})` : "",
      }),
      okType: "danger",
      okText: t("delete"),
      onOk: async () => {
        await Axios.post(
          "/api/admin/portfolio/batches/delete-batche",
          batch
        ).then((res) => {
          if (res.data?.success) {
            message.success(t("deleteSuccess"));
            setBatches((curr) => [...curr.filter((b) => b.ID !== batch.ID)]);
          }
        });
      },
    });
  };

  const fetchBatches = async () => {
    await Axios.get("/api/admin/portfolio/get-batches").then((res) => {
      setLoading(false);
      if (res.data?.data) {
        setBatches(res.data?.data);
        const total = res.data?.data.length ?? 0;
        setCount(total);
        setPageCount(Math.max(1, Math.ceil(total / pageSize)));
      }
    });
  };

  useEffect(() => {
    if (loading) {
      fetchBatches();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  return (
    <>
      <ImportProductsModal
        open={importModalVisible}
        onCancel={toggleImportModal}
        onImportComplete={() => {
          setLoading(true);
        }}
      />
      <FetchTrafficModal
        open={trafficModalVisible}
        onCancel={toggleTrafficModal}
      />
      <div className="flex justify-between items-center">
        <div className="text-content text-22 font-medium leading-[38px]">
          {t("title")}
        </div>

        <IUProtected permissions={["BATCH_UPLOAD-ALL-manage"]}>
          <div className="flex gap-3">
            <Button
              icon={<PlusCircleIcon className="stroke-content w-4" />}
              className="h-[40px] !text-content border-content opacity-60 hover:opacity-100"
              onClick={toggleImportModal}
            >
              {t("addSites")}
            </Button>
            <Button
              icon={<FileQuestionIcon className="stroke-content" />}
              className="h-[40px] !text-content border-content opacity-60 hover:opacity-100"
              onClick={toggleTrafficModal}
            >
              {t("examineSites")}
            </Button>
          </div>
        </IUProtected>
      </div>

      <div className="border-[#DEE8F4] border bg-white rounded-lg pb-5 mt-5">
        <div className="p-6 flex items-center justify-between gap-6">
          <span className="font-medium text-22 leading-[28px]">
            {t("recentBatches")}
          </span>
          <Button icon={<SyncOutlined />} onClick={() => setLoading(true)}>
            {t("refresh")}
          </Button>
        </div>
        <div className="p-6 min-h-[500px]">
          {!loading ? (
            <div className="grid lg:grid-cols-3 xxl:grid-cols-5 gap-6">
              {batches.map((batch, index) => (
                <Link key={index} href={`/admin/batches/${batch.ID}`}>
                  <div className="bg-[#F9FAFB] border-[#EAECF0] border rounded-xl text-black">
                    <div className="p-4 border-[#EAECF0] border-b gap-[20px] flex justify-between items-center">
                      <div className="flex gap-4  items-center">
                        <div className="rounded-full bg-[#F2F4F7] flex items-center justify-center h-[40px] min-w-[40px] w-[40px]">
                          {batch.PROCESSED !== batch.TOTAL_SITES ? (
                            <HourglassOutlined className="w-[16px] text-blue-800 animate-spin" />
                          ) : batch.TOTAL_SITES === batch.PUBLISHED ? (
                            <CheckMarkIcon className="w-[16px]" />
                          ) : (
                            <AlertCircleIcon className="w-[16px]" />
                          )}
                        </div>
                        <div className="text-16 font-medium leading-[28px]">
                          {moment(batch.CREATED_AT).format("DD.MM.YYYY")}
                        </div>
                      </div>

                      <div className="text-right text-16 whitespace-nowrap overflow-hidden text-ellipsis">
                        {truncate(batch.TITLE, 150)}
                      </div>
                    </div>
                    <div className="flex p-4 gap-2 border-[#EAECF0] border-b items-end">
                      {batch.PROCESSED !== batch.TOTAL_SITES ? (
                        <div>
                          <span className="font-medium text-blue-800 text-[36px] leading-[44px]">
                            {formatNumber(batch.PROCESSED, "en")}
                          </span>
                          <span className="font-medium text-[18px]">
                            / {formatNumber(batch.TOTAL_SITES, "en")}
                          </span>
                        </div>
                      ) : (
                        <span className="font-medium text-[36px] leading-[44px]">
                          {formatNumber(batch.TOTAL_SITES, "en")}
                        </span>
                      )}
                      <span className="text-[16px] leading-[24px] mb-1">
                        {t("sites")}
                      </span>
                    </div>
                    <div className="flex flex-col p-4 gap-3 border-[#EAECF0] border-b items-end">
                      <div className="flex w-full justify-between text-[#475467] font-medium text-[14px]">
                        <span>{t("newProducts")}</span>
                        <span>{formatNumber(batch.NEW_SITES, "en")}</span>
                      </div>
                      <div className="flex w-full justify-between text-[#475467] font-medium text-[14px]">
                        <span>{t("alreadyInPortfolio")}</span>
                        <span>{formatNumber(batch.DUPLICATE_SITES, "en")}</span>
                      </div>
                      <div className="flex w-full justify-between text-[#475467] font-medium text-[14px]">
                        <span>{t("readyToPublish")}</span>
                        <span>
                          {formatNumber(batch.READY_TO_PUBLISH, "en")}
                        </span>
                      </div>
                      <div className="flex w-full justify-between text-[#475467] font-medium text-[14px]">
                        <span>{t("published")}</span>
                        <span>{formatNumber(batch.PUBLISHED, "en")}</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center p-4 gap-2">
                      <span className="text-[16px] leading-[24px]">
                        {batch.FROM}
                      </span>

                      <IUProtected permissions={["BATCH_UPLOAD-ALL-manage"]}>
                        <span
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          onPointerDown={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                        >
                          <Button
                            icon={<DeleteOutlined />}
                            type="text"
                            aria-label={t("delete")}
                            onClick={handleBatchDelete(batch)}
                          />
                        </span>
                      </IUProtected>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="h-[200px] flex justify-center items-center">
              <Spinner />
            </div>
          )}
        </div>

        <div className="px-6 pt-2 pb-4 flex justify-between items-center">
          <span>
            {count < pageSize ? count : pageSize} {t("of")}{" "}
            {formatCommas(count)}
          </span>
          <Pagination
            activePage={page}
            maxPages={pageCount}
            onPageChange={setPage}
          />
        </div>
      </div>
    </>
  );
}

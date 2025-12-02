"use client";

import Button from "@/components/Customized/Button";
import BulkEditModal from "@/components/Modals/Portfolio/BulkEditModal";
import ConfirmSubmitModal from "@/components/Modals/Portfolio/ConfirmSubmitModal";
import SingleEditModal from "@/components/Modals/Portfolio/SingleEditModal";
import BasicMeta from "@/components/Others/BasicMeta";
import IUProtected from "@/components/Others/IUProtected";
import BatchExplicitProductsTable from "@/components/Tables/BatchExplicitProductsTable";
import BatchOverviewProductsTable from "@/components/Tables/BatchOverviewProductsTable";
import BatchPricingProductsTable from "@/components/Tables/BatchPricingProductsTable";
import BatchReviewProductsTable from "@/components/Tables/BatchReviewProductsTable";
import BatchUploadedProductsTable from "@/components/Tables/BatchUploadedProductsTable";
import { IBatch, IBatchProduct } from "@/types/portfolio";
import Axios from "@/utils/axios";
import { generateUniqueCode } from "@/utils/functions";
import { Modal, Spin, Tabs, message } from "antd";
import clsx from "clsx";
import moment from "moment";
import { useRouter } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

type ITabData = {
  OVERVIEW: {
    checked: string[];
    unchecked: string[];
    filters: any;
    selectedCount: number;
  };
  PRICING: {
    checked: string[];
    unchecked: string[];
    filters: any;
    selectedCount: number;
  };
  EXPLICIT: {
    checked: string[];
    unchecked: string[];
    filters: any;
    selectedCount: number;
  };
  REVIEW: {
    checked: string[];
    unchecked: string[];
    filters: any;
    selectedCount: number;
  };
};

export default function AdminBatchDetailsPage() {
  const t = useTranslations("AdminBatchDetails");
  const router = useRouter();
  const searchParams = useSearchParams();

  const [batch, setBatch] = useState<IBatch>({} as IBatch);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("OVERVIEW");
  const [transferring, setTransferring] = useState(false);
  const [transferringBack, setTransferringBack] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [forcedLoading, setForcedLoading] = useState(false);
  const [data, setData] = useState<ITabData>({
    OVERVIEW: {
      checked: [],
      unchecked: [],
      filters: {},
      selectedCount: 0,
    },
    PRICING: {
      checked: [],
      unchecked: [],
      filters: {},
      selectedCount: 0,
    },
    EXPLICIT: {
      checked: [],
      unchecked: [],
      filters: {},
      selectedCount: 0,
    },
    REVIEW: {
      checked: [],
      unchecked: [],
      filters: {},
      selectedCount: 0,
    },
  });

  const [confirmSubmitModalOpen, setConfirmSubmitModalOpen] = useState(false);
  const [bulkEditModalOpen, setBulkEditModalOpen] = useState(false);
  const [singleEditModalOpen, setSingleEditModalOpen] = useState(false);
  const [singleEditRecord, setSingleEditRecord] = useState({} as IBatchProduct);

  const handleSingleEdit = (record: IBatchProduct) => {
    setSingleEditModalOpen(true);
    setSingleEditRecord(record);
  };

  const getTabData = () => {
    const tabData: any = {
      OVERVIEW: {
        checked: data.OVERVIEW.checked,
        unchecked: data.OVERVIEW.unchecked,
        filters: data.OVERVIEW.filters,
        back_text: null,
        back_tab: null,
        next_text: t("actions.moveToPricing"),
        next_tab: "PRICING",
        selected: data.OVERVIEW.selectedCount,
      },
      PRICING: {
        checked: data.PRICING.checked,
        unchecked: data.PRICING.unchecked,
        filters: data.PRICING.filters,
        back_text: t("actions.moveToOverview"),
        back_tab: "OVERVIEW",
        next_text: batch.IS_EXPLICIT
          ? t("actions.moveToExplicit")
          : t("actions.moveToReview"),
        next_tab: batch.IS_EXPLICIT ? "EXPLICIT" : "REVIEW",
        selected: data.PRICING.selectedCount,
      },
      EXPLICIT: {
        checked: data.EXPLICIT.checked,
        unchecked: data.EXPLICIT.unchecked,
        filters: data.EXPLICIT.filters,
        back_text: t("actions.moveToOverview"),
        back_tab: "PRICING",
        next_text: t("actions.moveToReview"),
        next_tab: "REVIEW",
        selected: data.EXPLICIT.selectedCount,
      },
      REVIEW: {
        checked: data.REVIEW.checked,
        unchecked: data.REVIEW.unchecked,
        filters: data.REVIEW.filters,
        back_text: batch.IS_EXPLICIT
          ? t("actions.moveToExplicit")
          : t("actions.moveToPricing"),
        back_tab: batch.IS_EXPLICIT ? "EXPLICIT" : "PRICING",
        next_text: t("actions.submitProducts"),
        next_tab: "REVIEW",
        selected: data.REVIEW.selectedCount,
      },
      PUBLISHED: {
        disableActions: true,
      },
    };

    return tabData[tab];
  };

  const handleFiltersChange = (tabKey: string) => (_filters: any) => {
    setData((curr) => {
      (curr as any)[tabKey] = {
        ...(curr as any)[tabKey],
        filters: _filters,
      };
      return { ...curr };
    });
  };

  const handleSelectedCountChange = (tabKey: string) => (_count: any) => {
    setData((curr) => {
      (curr as any)[tabKey] = {
        ...(curr as any)[tabKey],
        selectedCount: _count,
      };
      return { ...curr };
    });
  };

  const handleCheckedChange = (tabKey: string) => (_checked: any) => {
    setData((curr) => {
      (curr as any)[tabKey] = {
        ...(curr as any)[tabKey],
        checked: _checked,
      };
      return { ...curr };
    });
  };

  const handleUncheckedChange = (tabKey: string) => (_unchecked: any) => {
    setData((curr) => {
      (curr as any)[tabKey] = {
        ...(curr as any)[tabKey],
        unchecked: _unchecked,
      };
      return { ...curr };
    });
  };

  const handleBulkEditDone = () => {
    setBulkEditModalOpen(false);
    setForcedLoading(true);
    setTimeout(() => {
      setForcedLoading(false);
    }, 500);
  };

  const handleSubmitDone = () => {
    setConfirmSubmitModalOpen(false);
    setForcedLoading(true);
    setTimeout(() => {
      setForcedLoading(false);
    }, 500);
  };

  const handleTransferBackClick = () => {
    Modal.confirm({
      title: t("confirmTransferTitle"),
      content:
        tab === "REVIEW" ? (
          <div>
            {t("transferBackReviewContent")}
          </div>
        ) : (
          <div>
            {t("transferBackOverviewContent")}
          </div>
        ),
      okText: t("transfer"),
      okButtonProps: {
        className: "bg-[#3E4FEA!important] hover:bg-[#3E4FEACC!important]",
      },
      onOk: () => setTransferringBack(true),
    });
  };

  const handleTransferClick = () => {
    if (tab === "REVIEW") return setConfirmSubmitModalOpen(true);

    Modal.confirm({
      title: t("confirmTransferTitle"),
      content:
        tab === "OVERVIEW" ? (
          <div>
            {t("transferOverviewContent")}
            <br />
            <br />
            {t("transferOverviewNote")}
          </div>
        ) : (
          <div>
            {t("transferPricingContent")}
            <br />
            <br />
            {t("transferPricingNote")}
          </div>
        ),
      okText: t("transfer"),
      okButtonProps: {
        className: "bg-[#3E4FEA!important] hover:bg-[#3E4FEACC!important]",
      },
      onOk: () => setTransferring(true),
    });
  };

  const handleDeleteClick = () => {
    Modal.confirm({
      title: t("confirmDeleteTitle"),
      content: t("confirmDeleteContent"),
      okText: t("delete"),
      okButtonProps: {
        className: "bg-[#C34B4B!important] hover:bg-[#C34B4BCC!important]",
      },
      onOk: () => setDeleting(true),
    });
  };

  const handleStageTransfer = async (goingBack = false) => {
    const msgId = generateUniqueCode();

    message.open({
      content: t("saving"),
      key: msgId,
      type: "loading",
      duration: 0,
    });

    const dataToBeUpdated = {
      STAGE: goingBack ? getTabData().back_tab : getTabData().next_tab,
    };

    const payload = {
      goingBack,
      backTab: getTabData().back_tab,
      nextTab: getTabData().next_tab,
      checked: getTabData().checked,
      unchecked: getTabData().unchecked,
      batchId: batch.ID,
      currentStage: tab,
      dataToBeUpdated,
      ...getTabData().filters,
    };

    const resp = await Axios.post(
      "/api/admin/portfolio/bulk-update-batch-products",
      payload,
    );

    message.destroy(msgId);
    setTransferring(false);
    setTransferringBack(false);

    if (resp.data?.error) {
      return message.error(t("errors.generic"));
    }

    message.success(t("transferSuccess"));
    setForcedLoading(true);
    setTimeout(() => {
      setForcedLoading(false);
    }, 500);
  };

  const handleDeletion = async () => {
    const msgId = generateUniqueCode();

    message.open({
      content: t("deleting"),
      key: msgId,
      type: "loading",
      duration: 0,
    });

    const payload = {
      checked: getTabData().checked,
      unchecked: getTabData().unchecked,
      batchId: batch.ID,
      currentStage: tab,
      ...getTabData().filters,
    };

    const resp = await Axios.post(
      "/api/admin/portfolio/bulk-delete-batch-products",
      payload,
    );

    message.destroy(msgId);
    setDeleting(false);

    if (resp.data?.error) {
      return message.error(t("errors.generic"));
    }

    message.success(t("deleteSuccess"));
    setForcedLoading(true);
    setTimeout(() => {
      setForcedLoading(false);
    }, 500);
  };

  const fetchBatchDetails = async () => {
    const resp = await Axios.post("/api/admin/portfolio/get-batch-details", {
      batchId: searchParams.get("batchId"),
    });

    if (resp.data?.data?.ID) {
      setBatch(resp.data?.data);
      setLoading(false);
    } else {
      router.push("/admin/batches");
    }
  };

  useEffect(() => {
    if (loading && searchParams.get("batchId")?.length) {
      fetchBatchDetails();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, searchParams]);

  useEffect(() => {
    if (deleting) {
      handleDeletion();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deleting]);

  useEffect(() => {
    if (transferring) {
      handleStageTransfer();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transferring]);

  useEffect(() => {
    if (transferringBack) {
      handleStageTransfer(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transferringBack]);

  if (loading) {
    return (
      <>
        <BasicMeta title={t("metaTitle")} />
        <div className="h-[80vh] flex justify-center items-center">
          <Spin />
        </div>
      </>
    );
  }

  return (
    <>
      <BasicMeta title={t("metaTitle")} />

      <div className="flex justify-between items-center">
        <div className="text-content text-22 font-medium leading-[38px]">
          {t("titlePrefix")} {moment(batch.CREATED_AT).format("DD.MM.YYYY")}
        </div>
      </div>

      <div className="border-[#DEE8F4] border bg-white rounded-lg pb-5 mt-5 text-14">
        {bulkEditModalOpen && (
          <BulkEditModal
            open={bulkEditModalOpen}
            onCancel={() => setBulkEditModalOpen(false)}
            apiData={{
              ...getTabData().filters,
              currentStage: tab,
              batchId: batch.ID,
              checked: getTabData().checked,
              unchecked: getTabData().unchecked,
            }}
            onDone={handleBulkEditDone}
          />
        )}
        {singleEditModalOpen && (
          <SingleEditModal
            batchProduct={singleEditRecord}
            open={singleEditModalOpen}
            onCancel={() => {
              setSingleEditModalOpen(false);
              setSingleEditRecord({} as IBatchProduct);
            }}
            onDone={() => {
              setSingleEditModalOpen(false);
              setSingleEditRecord({} as IBatchProduct);
              handleBulkEditDone();
            }}
          />
        )}

        <Tabs
          destroyInactiveTabPane
          activeKey={tab}
          onChange={setTab}
          tabBarStyle={{ padding: "0 24px", height: 70 }}
          tabBarExtraContent={
            getTabData().disableActions ? (
              <></>
            ) : (
              <IUProtected permissions={["BATCH_UPLOAD-ALL-manage"]}>
                <div className="flex justify-end items-center gap-2">
                  <div
                    hidden={!getTabData().selected}
                    className="text-primary mr-2"
                  >
                    {getTabData().selected} {t("selected")}
                  </div>

                  <Button
                    disabled={
                      !getTabData().checked.length ||
                      transferring ||
                      transferringBack
                    }
                    loading={deleting}
                    onClick={handleDeleteClick}
                    className={clsx({
                      "!border-red-300 !text-red-400":
                        getTabData().checked.length,
                    })}
                  >
                    {t("delete")}
                  </Button>
                  <Button
                    type="default"
                    disabled={
                      !getTabData().checked.length ||
                      transferringBack ||
                      transferring ||
                      deleting
                    }
                    onClick={() => setBulkEditModalOpen(true)}
                    className="border-content"
                  >
                    {t("bulkEdit")}
                  </Button>
                  {getTabData().back_text && (
                    <Button
                      type="default"
                      loading={transferringBack}
                      disabled={
                        !getTabData().checked.length || deleting || transferring
                      }
                      onClick={handleTransferBackClick}
                      className="border-content"
                    >
                      {getTabData().back_text}
                    </Button>
                  )}
                  <Button
                    type={!getTabData().checked.length ? "default" : "primary"}
                    loading={transferring}
                    disabled={
                      !getTabData().checked.length ||
                      deleting ||
                      transferringBack
                    }
                    onClick={handleTransferClick}
                  >
                    {getTabData().next_text}
                  </Button>
                </div>
              </IUProtected>
            )
          }
        >
          <Tabs.TabPane key="OVERVIEW" tab={t("tabs.overview")}>
            <BatchOverviewProductsTable
              forcedLoad={forcedLoading}
              onFiltersChange={handleFiltersChange("OVERVIEW")}
              onCheckedChange={handleCheckedChange("OVERVIEW")}
              onUncheckedChange={handleUncheckedChange("OVERVIEW")}
              onSelectedCountChange={handleSelectedCountChange("OVERVIEW")}
              onSingleEdit={handleSingleEdit}
            />
          </Tabs.TabPane>
          <Tabs.TabPane key="PRICING" tab={t("tabs.pricing")}>
            <BatchPricingProductsTable
              forcedLoad={forcedLoading}
              onFiltersChange={handleFiltersChange("PRICING")}
              onCheckedChange={handleCheckedChange("PRICING")}
              onUncheckedChange={handleUncheckedChange("PRICING")}
              onSelectedCountChange={handleSelectedCountChange("PRICING")}
              onSingleEdit={handleSingleEdit}
            />
          </Tabs.TabPane>
          {batch.IS_EXPLICIT ? (
            <Tabs.TabPane key="EXPLICIT" tab={t("tabs.explicit")}>
              <BatchExplicitProductsTable
                forcedLoad={forcedLoading}
                onFiltersChange={handleFiltersChange("EXPLICIT")}
                onCheckedChange={handleCheckedChange("EXPLICIT")}
                onUncheckedChange={handleUncheckedChange("EXPLICIT")}
                onSelectedCountChange={handleSelectedCountChange("EXPLICIT")}
                onSingleEdit={handleSingleEdit}
              />
            </Tabs.TabPane>
          ) : null}
          <Tabs.TabPane key="REVIEW" tab={t("tabs.review")}>
            {confirmSubmitModalOpen && (
              <ConfirmSubmitModal
                open={confirmSubmitModalOpen}
                onCancel={() => setConfirmSubmitModalOpen(false)}
                apiData={{
                  ...data?.REVIEW.filters,
                  currentStage: "REVIEW",
                  batchId: batch.ID,
                  checked: data.REVIEW.checked,
                }}
                onDone={handleSubmitDone}
              />
            )}
            <div className="overflow-none">
              <BatchReviewProductsTable
                forcedLoad={forcedLoading}
                onCheckedChange={handleCheckedChange("REVIEW")}
                onUncheckedChange={handleUncheckedChange("REVIEW")}
                onFiltersChange={handleFiltersChange("REVIEW")}
                onSelectedCountChange={handleSelectedCountChange("REVIEW")}
                onSingleEdit={handleSingleEdit}
              />
            </div>
          </Tabs.TabPane>
          <Tabs.TabPane key="PUBLISHED" tab={t("tabs.published")}>
            <BatchUploadedProductsTable forcedLoad={forcedLoading} />
          </Tabs.TabPane>
        </Tabs>
      </div>

      <div className="flex items-center gap-[10px] font-semibold mt-3 ml-[18px] text-12">
        <span>{t("saveChanges")}</span>

        <svg
          width={21}
          height={17}
          viewBox="0 0 21 17"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="20.1588" height="16.6831" rx="2.78052" fill="#F5F8FA" />
          <rect width="20.1588" height="16.6831" rx="2.78052" fill="#515D6A" />
          <path
            d="M8.19317 11.8702L5.59433 9.30296L8.19317 6.73572V11.8702ZM7.37165 9.8875V8.71842H14.5362V9.8875H7.37165ZM13.4027 9.8875V4.75302H14.5599V9.8875H13.4027Z"
            fill="#F5F8FA"
          />
        </svg>
      </div>
    </>
  );
}



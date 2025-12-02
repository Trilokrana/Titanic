"use client";

import BasicMeta from "@/components/Others/BasicMeta";
import { useShared } from "@/context/SharedContext";
import Axios from "@/utils/axios";
import { message, Spin } from "antd";
import { ToggleSwitch } from "flowbite-react";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

export default function AdminConfigsPage() {
  const t = useTranslations("AdminConfigs");
  const { internalUser } = useShared();
  const [loading, setLoading] = useState(true);
  const [showError, setShowError] = useState(false);

  const handleShowErrorChange = async (val: boolean) => {
    message.loading(t("updating"));

    try {
      const res = await Axios.post("/api/admin/configs/update-config", {
        CONFIG: "SHOW_TECHNICAL_ERROR",
        BOOL_VALUE: val,
      });
      if (!res.data?.error) {
        setShowError(val);
        message.success(t("updateSuccess"));
        setLoading(true);
      } else {
        message.error(t("updateError"));
      }
    } catch {
      message.error(t("updateError"));
    }
  };

  const checkError = async () => {
    try {
      const resp = await Axios.post("/api/admin/configs/show-error");
      const data = resp?.data?.data;
      if (data?.length) {
        setShowError(data?.[0]?.BOOL_VALUE);
      }
    } catch {
      message.error(t("loadError"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (loading) {
      checkError();
    }
  }, [loading]);

  const canManage =
    internalUser.PERMISSIONS?.includes("CONFIGS-ALL-manage") ?? false;

  return (
    <>
      <BasicMeta title={t("metaTitle")} />

      <div className="text-content text-22 xl:text-24 font-medium leading-[38px]">
        {t("title")}
      </div>

      <div className="py-5 px-6 mt-5 border border-[#DEE8F4] bg-white rounded-lg p-5 flex items-center gap-5">
        <div className="text-18 font-medium">{t("showTechnicalError")}</div>
        {loading ? (
          <Spin />
        ) : (
          <ToggleSwitch
            disabled={!canManage}
            checked={showError}
            label=""
            onChange={handleShowErrorChange}
          />
        )}
      </div>
    </>
  );
}



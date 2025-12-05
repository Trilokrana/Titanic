"use client";

import AdminPageLayout from "@/components/Layout/MainLayouts/AdminPageLayout";
import BasicMeta from "@/components/Others/BasicMeta";
import { useShared } from "@/context/SharedContext";
import Axios from "@/utils/axios";
import { PlusOutlined, UserSwitchOutlined } from "@ant-design/icons";
import { ArrowPathIcon, CheckCircleIcon } from "@heroicons/react/24/outline";
import { Button, Card, Spin } from "antd";
import { useMessage } from "@/hooks/useMessage";
import clsx from "clsx";
import { useRouter } from "@/i18n/routing";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

export default function AdminSwitchAccountPage() {
  const t = useTranslations("AdminSwitchAccount");
  const router = useRouter();
  const { internalUser, setInternalUser, switchIntAccMode } = useShared();
  const message = useMessage();

  const [loading, setLoading] = useState(false);
  const [activeMode, setActiveMode] = useState<"INTERNAL" | "CLIENT">(
    "INTERNAL",
  );
  const [linkedClient, setLinkedClient] = useState<string | null>(null);

  useEffect(() => {
    if (internalUser) {
      setActiveMode(internalUser.ACTIVE_MODE);
      setLinkedClient(internalUser.LINKED_CLIENT_ACCOUNT);
    }
  }, [internalUser]);

  const handleSwitch = async (mode: "INTERNAL" | "CLIENT") => {
    if (mode === activeMode) return;
    setLoading(true);
    switchIntAccMode(mode, () => setLoading(false));
  };

  const handleCreateClientAccount = async (e?: any) => {
    e?.preventDefault();
    e?.stopPropagation();

    setLoading(true);
    try {
      const { data } = await Axios.post(
        "/api/super-admin/create-client-account",
      );
      if (data?.data?.ID) {
        setLinkedClient(data?.data?.LINKED_CLIENT_ACCOUNT);
        setInternalUser({ ...internalUser, ...data?.data });
      }
      message.success(t("createClientSuccess"));
    } catch {
      message.error(t("createClientError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <BasicMeta title={t("metaTitle")} />
      <div className="text-content text-22 xl:text-24 font-medium leading-[38px]">
        {t("title")}
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card
          className={clsx(
            "transition-all duration-200 border-2 rounded-xl p-5 cursor-pointer hover:shadow-md",
            activeMode === "INTERNAL"
              ? "border-blue-500 bg-blue-50"
              : "border-gray-200",
          )}
          onClick={() => handleSwitch("INTERNAL")}
        >
          <div className="flex items-center gap-4">
            <UserSwitchOutlined className="text-3xl text-primary" />
            <div>
              <div className="text-lg font-semibold">
                {t("internalAccountTitle")}
              </div>
              <div className="text-gray-500 text-sm">
                {t("internalAccountDesc")}
              </div>
            </div>
            {activeMode === "INTERNAL" && (
              <CheckCircleIcon className="w-6 h-6 text-primary ml-auto" />
            )}
          </div>
        </Card>

        <Card
          className={clsx(
            "transition-all duration-200 border-2 rounded-xl p-5 cursor-pointer hover:shadow-md",
            activeMode === "CLIENT"
              ? "border-green-500 bg-green-50"
              : "border-gray-200",
          )}
          onClick={() => handleSwitch("CLIENT")}
        >
          <div className="flex items-center gap-4">
            <UserSwitchOutlined className="text-3xl text-green-600" />
            <div className="flex-1">
              <div className="text-lg font-semibold">
                {t("clientAccountTitle")}
              </div>
              {linkedClient ? (
                <div className="text-gray-500 text-sm">
                  {t("linkedClientLabel")}{" "}
                  <span className="font-medium text-gray-700">
                    {linkedClient}
                  </span>
                </div>
              ) : (
                <div className="text-gray-500 text-sm">
                  {t("noLinkedClient")}
                </div>
              )}
            </div>
            {activeMode === "CLIENT" && (
              <CheckCircleIcon className="w-6 h-6 text-green-600" />
            )}
          </div>

          {!linkedClient && (
            <div className="mt-4">
              <Button
                icon={<PlusOutlined />}
                type="primary"
                className="bg-primary"
                onClick={handleCreateClientAccount}
              >
                {t("createClientCta")}
              </Button>
            </div>
          )}
        </Card>
      </div>

      {loading && (
        <div className="fixed inset-0 flex items-center justify-center bg-white/50 backdrop-blur-sm z-50">
          <Spin
            indicator={
              <ArrowPathIcon className="w-8 h-8 text-primary animate-spin" />
            }
          />
        </div>
      )}
    </>
  );
}

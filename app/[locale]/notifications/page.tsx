"use client";
import Button from "@/components/Customized/Button";
import BasicMeta from "@/components/Others/BasicMeta";
import {
  contentPublisherNotifications,
  financialNotifications,
  orderStatusNotifications,
  subscriptionNotifications,
} from "@/data/notificationPreferences";
import Axios from "@/utils/axios";
import { message, Skeleton, Switch } from "antd";
import { useTranslations, useLocale } from "next-intl";

import React, { useEffect, useState } from "react";
import styled from "styled-components";

interface PreferencesResponse {
  emailPreferences: Record<string, boolean>;
}

interface NotificationSectionProps {
  title: string;
  notifications: { key: string; title: string; description: string }[];
  emailPreferences: Record<string, boolean>;
  handleToggle: (key: string) => void;
}

const CustomSwitch = styled(Switch)`
  background-color: #e3e3e3 !important; /* Default OFF state color */

  &:hover {
    background-color: #c9c7c7 !important; /* Hover effect when OFF */
  }

  &.ant-switch-checked {
    background-color: #1677ff !important; /* Default ON state color */
  }

  &.ant-switch-checked:hover {
    background-color: #125ec9 !important; /* Hover effect when ON */
  }
`;

const index = () => {
  const t = useTranslations("notification_preferences");
  const lang = useLocale();

  const [emailPreferences, setEmailPreferences] = useState<
    Record<string, boolean>
  >({});

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchNotificationPreferences = async () => {
    setLoading(true);
    try {
      const { data } = await Axios.get<PreferencesResponse>(
        "/api/settings/get-notification-preferences"
      );
      setEmailPreferences(data?.emailPreferences ?? {});
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (key: string) => {
    setEmailPreferences((prev) => ({
      ...prev,
      [key]: !prev[key], // Toggle the value
    }));
  };

  const handleSavePreferences = async () => {
    setSaving(true);
    try {
      await Axios.put("/api/settings/update-notification-preferences", {
        emailPreferences,
      });
      message.success("Notification preferences updated!");
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    fetchNotificationPreferences();
  }, []);
  return (
    <>
      <BasicMeta title="Settings" url="/settings" />

      <div className="bg-white rounded-[8px] w-full">
        <div className="p-6 flex gap-12">
          <div className="w-[360px]">
            <div className="font-semibold text-16">
              {t("Notification Preferences")}
            </div>
            <div className="mt-2 text-14  opacity-75">
              {t(
                "Check/uncheck which notification you would like to receive from Linkbroker platform"
              )}
            </div>
          </div>
          <div className="flex-1">
            {loading ? (
              <Skeleton active className="w-6/12" />
            ) : (
              <div className="flex flex-col gap-8">
                <NotificationSection
                  title="Financial Notifications"
                  notifications={financialNotifications}
                  emailPreferences={emailPreferences}
                  handleToggle={handleToggle}
                />
                <NotificationSection
                  title="Order Status Notifications"
                  notifications={orderStatusNotifications}
                  emailPreferences={emailPreferences}
                  handleToggle={handleToggle}
                />
                <NotificationSection
                  title="Content & Publisher Notifications"
                  notifications={contentPublisherNotifications}
                  emailPreferences={emailPreferences}
                  handleToggle={handleToggle}
                />
                <NotificationSection
                  title="Subscription & General Updates"
                  notifications={subscriptionNotifications}
                  emailPreferences={emailPreferences}
                  handleToggle={handleToggle}
                />
              </div>
            )}

            <div className="mt-6">
              {loading ? (
                <Skeleton.Button active className="!w-[150px]" size="large" />
              ) : (
                <Button
                  loading={saving}
                  type="primary"
                  size="large"
                  onClick={handleSavePreferences}
                >
                  {t("Save Preferences")}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default index;

const NotificationSection: React.FC<NotificationSectionProps> = ({
  title,
  notifications,
  emailPreferences,
  handleToggle,
}) => {
  const t = useTranslations("notification_preferences");
  return (
    <div>
      <div className="text-16 font-semibold">{t(title)}</div>
      <div className="flex flex-col gap-2 mt-4">
        {notifications.map(({ key, title, description }) => (
          <div key={key} className="flex justify-between gap-6 items-start">
            <div>
              <CustomSwitch
                checked={emailPreferences[key] ?? true}
                onChange={() => handleToggle(key)}
              />
            </div>
            <div className="flex-1">
              <div className="font-medium text-14">{t(title)}</div>
              <div className="text-[13px] opacity-75">{t(description)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

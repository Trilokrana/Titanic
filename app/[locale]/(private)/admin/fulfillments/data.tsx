"use client";

import DisavowFulfillmentsView from "@/components/Others/DisavowFulfillmentsView";
import LinkFulfillmentsView from "@/components/Others/LinkFulfillmentsView";
import PressReleaseFulfillmentsView from "@/components/Others/PressReleaseFulfillmentsView";
import Show from "@/components/Others/Show";
import Axios from "@/utils/axios";
import { Badge, message, Segmented, Spin, Tabs } from "antd";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import styled from "styled-components";

const StyledSegmented = styled(Segmented)`
  .ant-segmented-group {
    gap: 12px;
  }
  .ant-segmented-item {
    height: 40px;
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .ant-segmented-item:hover {
    height: 40px;
  }
  .ant-segmented-item-label {
    color: #475467;
    font-weight: 400;
  }
  .ant-segmented-item-selected {
    box-shadow: none;

    .ant-segmented-item-label {
      color: #475467;
      font-weight: 500;
    }
  }
  .ant-segmented-item-label {
    line-height: 40px;
    padding-left: 12px;
    padding-right: 12px;
    display: flex;
    justify-content: center;
    align-items: center;
  }
`;

export default function AdminFulfillmentsPage() {
  const t = useTranslations("AdminFulfillments");
  const [tab, setTab] = useState<"LINKS" | "DISAVOW" | "PRESS_RELEASE">(
    "LINKS"
  );
  const [loading, setLoading] = useState(false);
  const [ordersCount, setOrdersCount] = useState({
    contentlinks_count: 0,
    disavow_count: 0,
    press_release_count: 0,
    digital_pr_count: 0,
  });

  const fetchOrdersCount = async () => {
    try {
      setLoading(true);

      // Fetch active Links orders count (exclude FINISHED and CANCELLED)
      const linksStatuses = [
        "CUSTOMIZED",
        "CONTENT APPROVED",
        "REJECTED",
        "NOT RESPONDING",
        "ALTERNATIVES",
        "PROCEEDING",
      ];
      let activeLinksCount = 0;

      for (const status of linksStatuses) {
        try {
          const { count } = await Axios.post("/api/admin/get-fulfillments", {
            status,
            page: 1,
            pageSize: 1,
            orderType: "", // All order types
          }).then((res) => res.data);
          activeLinksCount += count || 0;
        } catch (err) {
          console.error(`Error fetching Links count for status ${status}:`, err);
        }
      }

      // Fetch active Disavow orders count (only CUSTOMIZED)
      let activeDisavowCount = 0;
      try {
        const { count } = await Axios.post("/api/admin/disavow/get-fulfillments", {
          status: "CUSTOMIZED",
          page: 1,
          pageSize: 1,
        }).then((res) => res.data);
        activeDisavowCount = count || 0;
      } catch (err) {
        console.error("Error fetching Disavow count:", err);
      }

      // Fetch active Press Release orders count (exclude FINISHED)
      const pressReleaseStatuses = [
        "CUSTOMIZED",
        "AWAITING APPROVAL",
        "CONTENT APPROVED",
      ];
      let activePressReleaseCount = 0;

      for (const status of pressReleaseStatuses) {
        try {
          const { count } = await Axios.post(
            "/api/admin/press-release/get-fulfillments",
            {
              status,
              page: 1,
              pageSize: 1,
            }
          ).then((res) => res.data);
          activePressReleaseCount += count || 0;
        } catch (err) {
          console.error(
            `Error fetching Press Release count for status ${status}:`,
            err
          );
        }
      }

      setOrdersCount({
        contentlinks_count: activeLinksCount,
        disavow_count: activeDisavowCount,
        press_release_count: activePressReleaseCount,
        digital_pr_count: 0,
      });
    } catch (error: any) {
      // eslint-disable-next-line no-console
      console.error(error);
      message.error(t("errors.generic"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrdersCount();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const TabsList = [
    {
      value: "LINKS",
      label: (
        <div className="min-w-[100px]">
          <Badge
            count={ordersCount?.contentlinks_count}
            offset={[20, 0]}
            overflowCount={Infinity}
          >
            <span>{t("tabs.links")}</span>
          </Badge>
        </div>
      ),
    },
    {
      value: "DISAVOW",
      label: (
        <div className="min-w-[100px]">
          <Badge count={ordersCount?.disavow_count} offset={[16, 0]}>
            <span>{t("tabs.disavow")}</span>
          </Badge>
        </div>
      ),
    },
    {
      value: "PRESS_RELEASE",
      label: (
        <div className="min-w-[135px]!">
          <Badge count={ordersCount?.press_release_count} offset={[10, 0]}>
            <span>{t("tabs.pressRelease")}</span>
          </Badge>
        </div>
      ),
    },
  ];

  return (
    <>
      <Show IF={loading}>
        <div className="flex items-center justify-center h-[600px]">
          <Spin />
        </div>
      </Show>

      <Show IF={!loading}>
        <div>
          <div className="flex items-center gap-6">
            <div className="text-content text-22 font-medium leading-[38px]">
              {t("title")}
            </div>

            <StyledSegmented
              options={TabsList.map((i) => ({
                ...i,
              }))}
              value={tab}
              onChange={(value) => {
                setTab(value as typeof tab);
              }}
            />
          </div>

          <Tabs
            activeKey={tab}
            tabBarStyle={{ display: "none" }}
            items={[
              {
                label: t("tabs.links"),
                key: "LINKS",
                children: <LinkFulfillmentsView />,
              },
              {
                label: t("tabs.disavow"),
                key: "DISAVOW",
                children: <DisavowFulfillmentsView />,
              },
              {
                label: t("tabs.pressRelease"),
                key: "PRESS_RELEASE",
                children: <PressReleaseFulfillmentsView />,
              },
            ]}
          />
        </div>
      </Show>
    </>
  );
}

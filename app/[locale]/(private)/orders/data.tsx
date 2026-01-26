"use client";
import ContentSubsView from "@/components/Orders/ContentSubsView";
import OrdersView from "@/components/Orders/OrdersView";
import BasicMeta from "@/components/Others/BasicMeta";
import { useRouter } from "@/i18n/routing";
import { ConfigProvider, Segmented, Tabs } from "antd";
import { useLocale, useTranslations } from "next-intl";
import { Inter } from "next/font/google";
import { usePathname } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import { useShared } from "@/context/SharedContext";
import { hasRolePermission } from "@/utils/functions";

import { useEffect, useRef, useState } from "react";
import styled from "styled-components";

const inter = Inter({ subsets: ["latin"] });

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

export default function Backlinks() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = useTranslations("Orders");
  const { customer } = useShared();

  const tableRef = useRef(null);

  const [tab, setTab] = useState("ORDERS");
  const [loading, setLoading] = useState(false);

  const TabsList = [
    {
      value: "ORDERS",
      label: "Orders",
    },
    ...(hasRolePermission(customer, "ADMIN")
      ? [
          {
            value: "CONTENT_SUBSCRIPTIONS",
            label: "Content Subscriptions",
          },
        ]
      : []),
  ];

  useEffect(() => {
    if (
      hasRolePermission(customer, "ADMIN") &&
      (searchParams.get("is_premium_content") == "true" ||
        window.location.hash?.includes("#CONTENT_SUBSCRIPTIONS"))
    ) {
      setTab("CONTENT_SUBSCRIPTIONS");
    } else if (!hasRolePermission(customer, "ADMIN")) {
      // Redirect non-admin users trying to access Content Subscriptions
      if (
        searchParams.get("is_premium_content") == "true" ||
        window.location.hash?.includes("#CONTENT_SUBSCRIPTIONS") ||
        tab === "CONTENT_SUBSCRIPTIONS"
      ) {
        setTab("ORDERS");
        // Remove hash and query param
        if (window.location.hash?.includes("#CONTENT_SUBSCRIPTIONS")) {
          window.history.replaceState(null, "", window.location.pathname);
        }
        if (searchParams.get("is_premium_content") == "true") {
          router.replace("/orders");
        }
      }
    }
  }, [searchParams, customer, tab, router]);

  return (
    <div className={"w-full text-[#475467] " + inter.className}>
      <BasicMeta title={t("Contentlinks")} url="/contentlinks" />

      <ConfigProvider
        theme={{
          token: {
            fontFamily: inter.style.fontFamily,
            borderRadius: 4,
          },
          components: {
            Button: {
              defaultBg: "#F5F8FA",
              defaultActiveBg: "#f1f4f6",
              defaultHoverBg: "#f1f4f6",
              defaultActiveColor: "#475467",
              defaultHoverColor: "#475467",
              fontSize: 12,
              fontWeightStrong: 500,
            },
            Segmented: {
              trackBg: "white",
              itemSelectedBg: "#F5F8FA",
              itemHoverBg: "#FAFBFC",
              itemActiveBg: "#F5F8FA",
            },
            Select: {
              colorTextPlaceholder: "#475467",
              fontSize: 12,
              fontWeightStrong: 500,
              selectorBg: "#F5F8FA",
            },
            Input: {
              colorTextPlaceholder: "#475467",
              fontSize: 12,
              fontWeightStrong: 500,
            },
            Table: {
              borderColor: "#EAECF0",
              headerBg: "white",
              headerSplitColor: "transparent",
              cellPaddingBlock: 16,
              cellPaddingInline: 24,
              rowHoverBg: "#FAFBFC",
            },
            Pagination: {
              itemActiveBg: "#F9FAFB",
              fontSize: 120,
            },
            Menu: {
              fontSize: 12,
              padding: 16,
              itemHeight: 34,
            },
          },
        }}
      >
        <div className="bg-white min-h-[50px] px-4 py-2 rounded-md flex items-center">
          <StyledSegmented
            options={TabsList.map((i) => ({
              ...i,
              label: typeof i.label == "string" ? t(i.label) : i.label,
            }))}
            value={tab}
            onChange={(value) => {
              setTab(value as string);
            }}
          />
        </div>

        <div ref={tableRef} className="bg-white mt-[25px]">
          <Tabs
            activeKey={tab}
            tabBarStyle={{ display: "none" }}
            items={[
              {
                key: "ORDERS",
                label: t("Orders"),
                children: <OrdersView />,
              },
              ...(hasRolePermission(customer, "ADMIN")
                ? [
                    {
                      key: "CONTENT_SUBSCRIPTIONS",
                      label: t("Content Subscriptions"),
                      children: <ContentSubsView />,
                    },
                  ]
                : []),
            ]}
          />
        </div>
      </ConfigProvider>
    </div>
  );
}

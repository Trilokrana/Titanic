"use client";

import Button from "@/components/Customized/Button";
import { CloudDownloadIcon, PrimeIcon, SearchIcon } from "@/components/Icons";
import CheckMarginModal from "@/components/Modals/Others/CheckMarginModal";
import CheckPortfolioModal from "@/components/Modals/Others/CheckPortfolioModal";
import ExportProductsModal from "@/components/Modals/Others/ExportProductsModal";
import FetchDomainDataModal from "@/components/Modals/Others/FetchDomainDataModal";
import FetchTrafficModal from "@/components/Modals/Others/FetchTrafficModal";
import TrackPrimeModal from "@/components/Modals/Others/TrackPrimeModal";
import AdminProductsTableView from "@/components/Others/AdminProductsTableView";
import BasicMeta from "@/components/Others/BasicMeta";
import IUProtected from "@/components/Others/IUProtected";
import {
  CurrencyDollarIcon,
  DocumentArrowDownIcon,
} from "@heroicons/react/24/outline";
import { Segmented, Tabs } from "antd";
import { useState } from "react";
import styled from "styled-components";
import { useTranslations } from "next-intl";

const StyledSegmented = styled(Segmented)`
  &.ant-segmented {
    padding: 8px !important;
  }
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
    line-height: 40px;
    padding-left: 12px;
    padding-right: 12px;
    display: flex;
    justify-content: center;
    align-items: center;
    transition: color 0.2s;
  }
  .ant-segmented-item-selected {
    box-shadow: none;
    background: #1a2742 !important;
    .ant-segmented-item-label {
      color: #fff !important;
      font-weight: 500;
    }
  }
`;

export default function AdminProductsPage() {
  const t = useTranslations("AdminProducts");

  const TabsList = [
    {
      value: "ALL",
      label: t("tabPortfolio"),
    },
    {
      value: "PRIME",
      label: <PrimeIcon />,
    },
    {
      value: "DEALS",
      label: t("tabDeals"),
    },
    {
      value: "NEW",
      label: t("tabNewProducts"),
    },
    {
      value: "EXPLICIT",
      label: t("tabSpecialTopics"),
    },
    {
      value: "NOFOLLOW",
      label: t("tabNofollow"),
    },
  ];

  const [tab, setTab] = useState<string>("ALL");
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [trafficModalVisible, setTrafficModalVisible] = useState(false);
  const [domainDataModalVisible, setDomainDataModalVisible] = useState(false);
  const [marginCheckModalVisible, setMarginCheckModalVisible] = useState(false);
  const [portfolioModalVisible, setPortfolioModalVisible] = useState(false);
  const [primeTrackingModalVisible, setPrimeTrackingModalVisible] =
    useState(false);

  const toggleExportModal = () => {
    setExportModalVisible(!exportModalVisible);
  };

  const toggleTrafficModal = () => {
    setTrafficModalVisible(!trafficModalVisible);
  };

  const toggleDomainDataModal = () => {
    setDomainDataModalVisible(!domainDataModalVisible);
  };

  const toggleMarginCheckModal = () => {
    setMarginCheckModalVisible(!marginCheckModalVisible);
  };

  const togglePrimeTrackingModal = () => {
    setPrimeTrackingModalVisible(!primeTrackingModalVisible);
  };

  const togglePortfolioModal = () => {
    setPortfolioModalVisible(!portfolioModalVisible);
  };

  return (
    <>
      <BasicMeta title={t("metaTitle")} />

      <FetchTrafficModal
        open={trafficModalVisible}
        onCancel={toggleTrafficModal}
      />
      <FetchDomainDataModal
        open={domainDataModalVisible}
        onCancel={toggleDomainDataModal}
      />
      <CheckMarginModal
        open={marginCheckModalVisible}
        onCancel={toggleMarginCheckModal}
      />
      <ExportProductsModal
        open={exportModalVisible}
        onCancel={toggleExportModal}
      />
      <TrackPrimeModal
        open={primeTrackingModalVisible}
        onCancel={togglePrimeTrackingModal}
      />
      <CheckPortfolioModal
        open={portfolioModalVisible}
        onCancel={togglePortfolioModal}
      />

      <div className="max-w-[1600px] mx-auto">
        <IUProtected permissions={["PRODUCTS-ALL-manage"]}>
          <div className="flex gap-3 justify-end">
            <Button
              icon={<SearchIcon className="stroke-content w-4" />}
              className="h-[36px] !text-content border-content opacity-60 hover:opacity-100"
              onClick={togglePortfolioModal}
            >
              {t("checkPortfolio")}
            </Button>
            <Button
              icon={<CurrencyDollarIcon className="stroke-content w-5" />}
              className="h-[36px] !text-content border-content opacity-60 hover:opacity-100"
              onClick={toggleMarginCheckModal}
            >
              {t("checkMargin")}
            </Button>
            <Button
              icon={<DocumentArrowDownIcon className="stroke-content w-5" />}
              className="h-[36px] !text-content border-content opacity-60 hover:opacity-100"
              onClick={toggleDomainDataModal}
            >
              {t("getDomainData")}
            </Button>
            <Button
              icon={<CloudDownloadIcon className="stroke-content" />}
              className="h-[36px] !text-content border-content opacity-60 hover:opacity-100"
              onClick={toggleTrafficModal}
            >
              {t("fetchTraffic")}
            </Button>
            <Button
              icon={<CloudDownloadIcon className="stroke-content" />}
              className="h-[36px] !text-content border-content opacity-60 hover:opacity-100"
              onClick={toggleExportModal}
            >
              {t("exportProducts")}
            </Button>
            <Button
              icon={<CloudDownloadIcon className="stroke-content" />}
              className="h-[36px] !text-content border-content opacity-60 hover:opacity-100"
              onClick={togglePrimeTrackingModal}
            >
              {t("primeProducts")}
            </Button>
          </div>
        </IUProtected>

        <div className="bg-white my-4 min-h-[50px] px-[16px] py-[16px] rounded-[6px] flex items-center border">
          <StyledSegmented
            options={TabsList.map((i) => ({
              ...i,
              label: i.label,
            }))}
            value={tab}
            onChange={(value) => {
              setTab(value as string);
            }}
          />
        </div>
        <Tabs activeKey={tab} tabBarStyle={{ display: "none" }}>
          <Tabs.TabPane key="ALL">
            <AdminProductsTableView section="ALL" />
          </Tabs.TabPane>
          <Tabs.TabPane key="PRIME">
            <AdminProductsTableView section="PRIME" />
          </Tabs.TabPane>
          <Tabs.TabPane key="DEALS">
            <AdminProductsTableView section="DEALS" />
          </Tabs.TabPane>
          <Tabs.TabPane key="NEW">
            <AdminProductsTableView section="NEW" />
          </Tabs.TabPane>
          <Tabs.TabPane key="EXPLICIT">
            <AdminProductsTableView section="EXPLICIT" />
          </Tabs.TabPane>
          <Tabs.TabPane key="NOFOLLOW">
            <AdminProductsTableView section="NOFOLLOW" />
          </Tabs.TabPane>
        </Tabs>
      </div>
    </>
  );
}

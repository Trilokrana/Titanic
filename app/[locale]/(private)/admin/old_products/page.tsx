"use client";

import { useState } from "react";

import Button from "@/components/Customized/Button";
import { CloudDownloadIcon, LinkIcon, SearchIcon } from "@/components/Icons";
import AddReviewModal from "@/components/Modals/OrderFlow/AddReviewModal";
import ImportProductsModal from "@/components/Modals/Others/ImportProductsModal";
import ProductSettingsModal from "@/components/Modals/Others/ProductSettingsModal";
import AdminProductsView from "@/components/Others/AdminProductsView";
import BasicMeta from "@/components/Others/BasicMeta";
import { IProduct } from "@/types/product";
import FetchTrafficModal from "@/components/Modals/Others/FetchTrafficModal";
import FetchDomainDataModal from "@/components/Modals/Others/FetchDomainDataModal";
import {
  CurrencyDollarIcon,
  DocumentArrowDownIcon,
} from "@heroicons/react/24/outline";
import CheckMarginModal from "@/components/Modals/Others/CheckMarginModal";
import ExportProductsModal from "@/components/Modals/Others/ExportProductsModal";
import TrackPrimeModal from "@/components/Modals/Others/TrackPrimeModal";
import ProductPublishersModal from "@/components/Modals/Others/ProductPublishersModal";
import CheckPortfolioModal from "@/components/Modals/Others/CheckPortfolioModal";
import IUProtected from "@/components/Others/IUProtected";
import { useTranslations } from "next-intl";

export default function AdminOldProductsPage() {
  const t = useTranslations("AdminOldProducts");

  const [selectedProduct, setSelectedProduct] = useState<IProduct>(
    {} as IProduct,
  );
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);
  const [ratingsModalVisible, setRatingsModalVisible] = useState(false);
  const [importModalVisible, setImportModalVisible] = useState(false);
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [trafficModalVisible, setTrafficModalVisible] = useState(false);
  const [domainDataModalVisible, setDomainDataModalVisible] = useState(false);
  const [marginCheckModalVisible, setMarginCheckModalVisible] = useState(false);
  const [portfolioModalVisible, setPortfolioModalVisible] = useState(false);
  const [primeTrackingModalVisible, setPrimeTrackingModalVisible] =
    useState(false);
  const [productPublishersModalVisible, setProductPublishersModalVisible] =
    useState(false);

  const [refreshProduct, setRefreshProducts] = useState(() => () => null);

  const toggleExportModal = () => {
    setExportModalVisible(!exportModalVisible);
  };

  const toggleImportModal = () => {
    setImportModalVisible(!importModalVisible);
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

      <ProductPublishersModal
        product={selectedProduct}
        open={productPublishersModalVisible}
        onCancel={() => setProductPublishersModalVisible(false)}
        onUpdate={() => refreshProduct()}
      />

      <ProductSettingsModal
        product={selectedProduct}
        show={settingsModalVisible}
        onClose={() => setSettingsModalVisible(false)}
        onUpdate={() => refreshProduct()}
      />
      <ImportProductsModal
        open={importModalVisible}
        onCancel={toggleImportModal}
        onImportComplete={() => refreshProduct()}
      />
      <FetchTrafficModal
        open={trafficModalVisible}
        onCancel={toggleTrafficModal}
      />
      <FetchDomainDataModal
        open={domainDataModalVisible}
        onCancel={toggleDomainDataModal}
      />
      <AddReviewModal
        product={selectedProduct}
        show={ratingsModalVisible}
        onClose={() => setRatingsModalVisible(false)}
        onFeedbackComplete={() => refreshProduct()}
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
      <div className="flex justify-between items-center">
        <div className="text-content text-22 font-medium leading-[38px]">
          {t("title")}
        </div>

        <IUProtected permissions={["PRODUCTS-ALL-manage"]}>
          <div className="flex gap-3">
            <Button
              icon={<SearchIcon className="stroke-content w-5" />}
              className="h-[40px] !text-content border-content opacity-60 hover:opacity-100"
              onClick={togglePortfolioModal}
            >
              {t("checkPortfolio")}
            </Button>
            <Button
              icon={<CurrencyDollarIcon className="stroke-content w-5" />}
              className="h-[40px] !text-content border-content opacity-60 hover:opacity-100"
              onClick={toggleMarginCheckModal}
            >
              {t("checkMargin")}
            </Button>
            <Button
              icon={<DocumentArrowDownIcon className="stroke-content w-5" />}
              className="h-[40px] !text-content border-content opacity-60 hover:opacity-100"
              onClick={toggleDomainDataModal}
            >
              {t("getDomainData")}
            </Button>
            <Button
              icon={<CloudDownloadIcon className="stroke-content" />}
              className="h-[40px] !text-content border-content opacity-60 hover:opacity-100"
              onClick={toggleTrafficModal}
            >
              {t("fetchTraffic")}
            </Button>
            <Button
              icon={<CloudDownloadIcon className="stroke-content" />}
              className="h-[40px] !text-content border-content opacity-60 hover:opacity-100"
              onClick={toggleExportModal}
            >
              {t("exportProducts")}
            </Button>
            <Button
              icon={<CloudDownloadIcon className="stroke-content" />}
              className="h-[40px] !text-content border-content opacity-60 hover:opacity-100"
              onClick={togglePrimeTrackingModal}
            >
              {t("primeProducts")}
            </Button>
          </div>
        </IUProtected>
      </div>
      <div>
        <div className="border-[#DEE8F4] bg-white rounded-lg pb-5 mt-5">
          <AdminProductsView
            setRefreshProducts={setRefreshProducts}
            onRatings={(p) => {
              setSelectedProduct(p);
              setRatingsModalVisible(true);
            }}
            onSettings={(p) => {
              setSelectedProduct(p);
              setSettingsModalVisible(true);
            }}
            onBuyingPriceUpdateClick={(p) => {
              setSelectedProduct(p);
              setProductPublishersModalVisible(true);
            }}
          />
        </div>
      </div>
    </>
  );
}



"use client";

import Button from "@/components/Customized/Button";
import { ArrowLeftCircleIcon } from "@/components/Icons";
import AdminPageLayout from "@/components/Layout/MainLayouts/AdminPageLayout";
import AddSiteModal from "@/components/Modals/Portfolio/AddSiteModal";
import EditSiteModal from "@/components/Modals/Portfolio/EditSiteModal";
import AdminPublisherDomainListsView from "@/components/Others/AdminPublisherDomainListsView";
import AdminPublisherGeneralInfoView from "@/components/Others/AdminPublisherGeneralInfoView";
import AdminPublisherOrderHistoryView from "@/components/Others/AdminPublisherOrderHistoryView";
import AdminPublisherPackageView from "@/components/Others/AdminPublisherPackageView";
import BasicMeta from "@/components/Others/BasicMeta";
import {
  TPublisher,
  TPublisherDomain,
  TPublisherOrder,
} from "@/types/publisher";
import { TPublisherPackage } from "@/types/publisher-package";
import Axios from "@/utils/axios";
import { message } from "antd";
import { Link, useRouter } from "@/i18n/routing";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function AdminPublisherDetailsPage() {
  const router = useRouter();
  const params = useParams<{ publisherId: string }>();
  const publisherId = params.publisherId;

  // pagination for domain list
  const domainListPageSize = 10;
  const domainListCurrentPageRef = useRef(1);
  const [pageCountDomainList, setPageCountDomainList] = useState(0);

  // pagination for order list
  const orderListPageSize = 10;
  const orderListCurrentPageRef = useRef(1);
  const [pageCountOrderList, setPageCountOrderList] = useState(0);

  // pagination for package list
  const packageListPageSize = 10;
  const packageListCurrentPageRef = useRef(1);
  const [pageCountPackageList, setPageCountPackageList] = useState(0);

  // general info
  const [publisherInfo, setPublisherInfo] = useState<TPublisher | null>(null);
  const [publisherInfoLoading, setPublisherInfoLoading] = useState(false);

  // domains
  const [domainsLoading, setDomainsLoading] = useState(false);
  const [domainsSearch, setDomainsSearch] = useState("");
  const [domains, setDomains] = useState<TPublisherDomain[]>([]);
  const [domainsMeta, setDomainsMeta] = useState<{
    count: number;
    avgBuyingPrice: number;
  } | null>(null);

  // orders
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersSearch, setOrdersSearch] = useState("");
  const [orders, setOrders] = useState<TPublisherOrder[]>([]);
  const [ordersMeta, setOrdersMeta] = useState<{
    count: number;
    totalProfit: number;
    totalTurnover: number;
  } | null>(null);

  // packages
  const [packagesLoading, setPackagesLoading] = useState(false);
  const [packagesSearch, setPackagesSearch] = useState("");
  const [packages, setPackages] = useState<TPublisherPackage[]>([]);
  const [packagesMeta, setPackagesMeta] = useState<{
    count: number;
    activeCount: number;
    inactiveCount: number;
  } | null>(null);

  // Domain info
  const [domainInfoLoading, setDomainInfoLoading] = useState(false);
  const [domainInfo, setDomainInfo] = useState<any | null>(null);

  // modals
  const [editSite, setEditSite] = useState<string | null>(null);
  const [showAddSiteModal, setShowAddSiteModal] = useState(false);

  const fetchPublisherInfo = async () => {
    setPublisherInfoLoading(true);
    try {
      const res = await Axios.post(
        "/api/admin/publisher-management/get-publisher-by-id",
        {
          publisherId,
        },
      );
      setPublisherInfo(res.data.data);
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setPublisherInfoLoading(false);
    }
  };

  const fetchDomains = async () => {
    setDomainsLoading(true);
    try {
      const res = await Axios.post(
        "/api/admin/publisher-management/get-publisher-domains",
        {
          publisherId,
          search: domainsSearch,
          page: domainListCurrentPageRef.current,
          pageSize: domainListPageSize,
        },
      );
      const { data, ...rest } = res.data;
      setDomains(data);
      setDomainsMeta(rest);
      setPageCountDomainList(
        Math.ceil(res?.data?.count / domainListPageSize) ?? 0,
      );
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setDomainsLoading(false);
    }
  };

  const fetchOrders = async () => {
    setOrdersLoading(true);
    try {
      const res = await Axios.post(
        "/api/admin/publisher-management/get-publisher-orders",
        {
          publisherId,
          search: ordersSearch,
          page: orderListCurrentPageRef.current,
          pageSize: orderListPageSize,
        },
      );
      const { data, ...rest } = res.data;
      setOrders(data);
      setOrdersMeta(rest);
      setPageCountOrderList(
        Math.ceil(res?.data?.count / orderListPageSize) ?? 0,
      );
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setOrdersLoading(false);
    }
  };

  const fetchPackages = async () => {
    setPackagesLoading(true);
    try {
      const res = await Axios.post(
        "/api/admin/publisher-management/get-publisher-packages",
        {
          publisherId,
          search: packagesSearch,
          page: packageListCurrentPageRef.current,
          pageSize: packageListPageSize,
        },
      );
      const { data, ...rest } = res.data;
      setPackages(data);
      setPackagesMeta(rest);
      setPageCountPackageList(
        Math.ceil(res?.data?.count / packageListPageSize) ?? 0,
      );
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setPackagesLoading(false);
    }
  };

  const fetchDomainData = async () => {
    setDomainInfoLoading(true);
    try {
      const res = await Axios.post(
        "/api/admin/publisher-management/get-domain-by-offerId",
        {
          publisherOfferId: editSite,
        },
      );
      const { data } = res.data;
      setDomainInfo(data);
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setDomainInfoLoading(false);
    }
  };

  useEffect(() => {
    if (!publisherId) return;
    fetchPublisherInfo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [publisherId]);

  useEffect(() => {
    if (!publisherId) return;
    const handler = setTimeout(() => {
      domainListCurrentPageRef.current = 1;
      fetchDomains();
    }, 400);
    return () => clearTimeout(handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [domainsSearch, publisherId]);

  useEffect(() => {
    if (!publisherId) return;
    const handler = setTimeout(() => {
      orderListCurrentPageRef.current = 1;
      fetchOrders();
    }, 400);
    return () => clearTimeout(handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ordersSearch, publisherId]);

  useEffect(() => {
    if (!publisherId) return;
    const handler = setTimeout(() => {
      packageListCurrentPageRef.current = 1;
      fetchPackages();
    }, 400);
    return () => clearTimeout(handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [packagesSearch, publisherId]);

  useEffect(() => {
    if (editSite) {
      fetchDomainData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editSite]);

  return (
    <AdminPageLayout>
      <BasicMeta title="Publisher Details" />

      <div className="flex flex-col gap-6 max-w-[1600px] mx-auto">
        <div className="flex gap-5 justify-between">
          <div className="flex gap-4 text-gray-900">
            <div className="text-2xl font-semibold leading-7">
              {publisherInfo?.COMPANY_NAME}
            </div>
            <Button
              icon={
                <ArrowLeftCircleIcon className="w-4 h-4 stroke-gray-500" />
              }
              onClick={() => router.push("/admin/publishers")}
            >
              Back
            </Button>
          </div>
          <div className="my-auto text-xs font-medium leading-5 text-gray-500">
            ID: {publisherInfo?.ID}
          </div>
        </div>

        <AdminPublisherGeneralInfoView
          publisherInfo={publisherInfo}
          loading={publisherInfoLoading}
          onUpdated={() => fetchPublisherInfo()}
        />

        <AdminPublisherDomainListsView
          loading={domainsLoading}
          domains={domains}
          totalSites={domainsMeta?.count ?? 0}
          avgBuyingPrice={domainsMeta?.avgBuyingPrice ?? 0}
          page={domainListCurrentPageRef.current}
          pageCount={pageCountDomainList}
          setPage={(page) => {
            domainListCurrentPageRef.current = page;
            fetchDomains();
          }}
          onSearch={(val) => setDomainsSearch(val)}
          onEditSite={(publisherOfferId) => setEditSite(publisherOfferId)}
          onDeleted={() => fetchDomains()}
          setShowAddSiteModal={setShowAddSiteModal}
        />

        <AdminPublisherOrderHistoryView
          loading={ordersLoading}
          orders={orders}
          totalOrders={ordersMeta?.count ?? 0}
          totalProfit={ordersMeta?.totalProfit ?? 0}
          totalTurnover={ordersMeta?.totalTurnover ?? 0}
          page={orderListCurrentPageRef.current}
          pageCount={pageCountOrderList}
          setPage={(page) => {
            orderListCurrentPageRef.current = page;
            fetchOrders();
          }}
          onSearch={(val) => setOrdersSearch(val)}
        />

        <AdminPublisherPackageView
          loading={packagesLoading}
          packages={packages}
          totalPackages={packagesMeta?.count ?? 0}
          activeCount={packagesMeta?.activeCount ?? 0}
          inactiveCount={packagesMeta?.inactiveCount ?? 0}
          page={packageListCurrentPageRef.current}
          pageCount={pageCountPackageList}
          setPage={(page) => {
            packageListCurrentPageRef.current = page;
            fetchPackages();
          }}
          onSearch={(val) => setPackagesSearch(val)}
        />

        {editSite && (
          <EditSiteModal
            loading={domainInfoLoading}
            open={!!editSite}
            domainInfo={domainInfo}
            onCancel={() => setEditSite(null)}
            onUpdated={() => fetchDomains()}
          />
        )}

        <AddSiteModal
          open={showAddSiteModal}
          onCancel={() => setShowAddSiteModal(false)}
          // @ts-ignore
          publisherId={publisherId}
          onDone={() => {
            fetchDomains();
            setShowAddSiteModal(false);
          }}
        />
      </div>
    </AdminPageLayout>
  );
}



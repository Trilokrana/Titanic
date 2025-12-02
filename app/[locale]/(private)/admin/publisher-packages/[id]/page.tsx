"use client";

import Button from "@/components/Customized/Button";
import { ArrowLeftCircleIcon } from "@/components/Icons";
import AdminPageLayout from "@/components/Layout/MainLayouts/AdminPageLayout";
import AddPublisherPackageDomainModal from "@/components/Modals/Others/AddPublisherPackageDomainModal";
import CreatePackageTransactionModal from "@/components/Modals/Others/CreatePackageTransactionModal";
import EditPublisherPackageModal from "@/components/Modals/Others/EditPublisherPackageModal";
import BasicMeta from "@/components/Others/BasicMeta";
import Show from "@/components/Others/Show";
import IUProtected from "@/components/Others/IUProtected";
import PublisherPackageChart from "@/components/Chart/PublisherPackageChart";
import { TPublisherPackage } from "@/types/publisher-package";
import Axios from "@/utils/axios";
import { MinusCircleIcon } from "@heroicons/react/24/outline";
import { Popconfirm, Spin, Tooltip } from "antd";
import moment from "moment";
import { Link, useRouter } from "@/i18n/routing";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Pagination from "@/components/Customized/Pagination";

type PackageDetails = TPublisherPackage & {
  COMPANY_NAME: string;
  EMAIL: string;
  TOTAL_TRANSACTION_COUNT: number;
  TOTAL_TRANSACTION_AMOUNT: number;
  APPROX_NUMBER_OF_LINKS: number;
  POTENTIAL_PROFIT: number;
  PROFIT_MARGIN: number;
  POTENTIAL_REVENUE: number;
};

export default function AdminPublisherPackageDetailsPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [loading, setLoading] = useState(false);
  const [domainsLoading, setDomainsLoading] = useState(false);
  const [transactionsLoading, setTransactionsLoading] = useState(false);

  const [createTransactionModalVisible, setCreateTransactionModalVisible] =
    useState(false);

  const [addDomainModalVisible, setAddDomainModalVisible] = useState(false);

  const [editPackageModalVisible, setEditPackageModalVisible] =
    useState(false);

  const [packageDetails, setPackageDetails] =
    useState<PackageDetails | null>(null);

  const [domains, setDomains] = useState<any[]>([]);
  const [domainsTotalCount, setDomainsTotalCount] = useState(0);

  const [transactions, setTransactions] = useState<any[]>([]);
  const [transactionsTotalCount, setTransactionsTotalCount] = useState(0);

  const domainsTablePage = useRef(1);
  const domainsTablePageSize = 10;

  const transactionsTablePage = useRef(1);
  const transactionsTablePageSize = 10;

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await Axios.post(
        "/api/admin/publisher-package/get-package-details",
        {
          packageId: id,
        },
      );
      setPackageDetails(res.data.data);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error fetching package details:", error);
      setPackageDetails(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchDomains = async () => {
    try {
      setDomainsLoading(true);
      const res = await Axios.post(
        "/api/admin/publisher-package/get-package-domains",
        {
          packageId: id,
          page: domainsTablePage.current,
          pageSize: domainsTablePageSize,
        },
      );
      setDomains(res.data.data);
      setDomainsTotalCount(res.data.count);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error fetching package domains:", error);
    } finally {
      setDomainsLoading(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      setTransactionsLoading(true);
      const res = await Axios.post(
        "/api/admin/publisher-package/get-package-transactions",
        {
          packageId: id,
          page: transactionsTablePage.current,
          pageSize: transactionsTablePageSize,
        },
      );
      setTransactions(res.data.data);
      setTransactionsTotalCount(res.data.count);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error fetching package transactions:", error);
    } finally {
      setTransactionsLoading(false);
    }
  };

  const handleRemoveDomain = async (domain: string) => {
    try {
      setDomainsLoading(true);
      await Axios.post("/api/admin/publisher-package/remove-package-domain", {
        packageId: id,
        domain,
      });
      await fetchDomains();
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error removing package domain:", error);
    } finally {
      setDomainsLoading(false);
    }
  };

  useEffect(() => {
    if (!id) return;
    fetchData();
    fetchDomains();
    fetchTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <>
      <AdminPageLayout>
        <BasicMeta title="Publisher Package" />

        <div className="flex gap-5 justify-between max-w-[1600px] mx-auto mb-6">
          <div className="flex gap-4 text-gray-900">
            <div className="text-2xl font-semibold leading-7">
              {packageDetails?.PACKAGE_NAME}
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
          {packageDetails && (
            <div className="my-auto text-xs font-medium leading-5 text-gray-500">
              ID: {packageDetails.ID}
            </div>
          )}
        </div>

        {/* Package Details */}
        <div className="flex flex-col p-6 self-stretch bg-white rounded-xl border border-gray-200 shadow-sm max-w-[1600px] mx-auto">
          <Show IF={loading}>
            <div className="flex items-center justify-center py-12 h-[200px]">
              <Spin />
            </div>
          </Show>
          <Show IF={!loading && !!packageDetails}>
            <>
              <div className="text-xl flex justify-between items-center font-bold mb-6 text-gray-800">
                <div>{packageDetails?.PACKAGE_NAME}</div>
                <IUProtected permissions={["PACKAGES-ALL-manage"]}>
                  <Button
                    type="primary"
                    onClick={() => {
                      setEditPackageModalVisible(true);
                    }}
                  >
                    Edit Package
                  </Button>
                </IUProtected>
              </div>
              <div className="grid grid-cols-5 gap-6">
                <div className="col-span-3">
                  <table className="w-full text-left border-separate [border-spacing:0.5rem]">
                    <tbody>
                      <tr>
                        <td className="font-semibold text-gray-600">
                          Company Name:
                        </td>
                        <td>{packageDetails?.COMPANY_NAME}</td>
                      </tr>
                      <tr>
                        <td className="font-semibold text-gray-600">Email:</td>
                        <td>{packageDetails?.EMAIL}</td>
                      </tr>
                      <tr>
                        <td className="font-semibold text-gray-600">Type:</td>
                        <td>
                          {packageDetails?.TYPE === "quantity"
                            ? "Quantity"
                            : "Amount"}
                        </td>
                      </tr>
                      <tr>
                        <td className="font-semibold text-gray-600">
                          All Products:
                        </td>
                        <td>{packageDetails?.ALL_PRODUCTS ? "Yes" : "No"}</td>
                      </tr>
                      <Show IF={packageDetails?.TYPE === "amount"}>
                        <>
                          <tr>
                            <td className="font-semibold text-gray-600">
                              Package Bonus:
                            </td>
                            <td>{packageDetails?.AMOUNT ?? "-"} EUR</td>
                          </tr>
                          <tr>
                            <td className="font-semibold text-gray-600">
                              Remaining:
                            </td>
                            <td>
                              {packageDetails?.PACKAGE_COST! -
                                packageDetails?.TOTAL_TRANSACTION_AMOUNT! >
                              0 ? (
                                <span className="text-green-600">
                                  {(
                                    packageDetails?.PACKAGE_COST! -
                                    packageDetails?.TOTAL_TRANSACTION_AMOUNT!
                                  ).toFixed(2)}
                                </span>
                              ) : (
                                <span className="text-red-600">0</span>
                              )}
                              <span> EUR</span>
                            </td>
                          </tr>
                        </>
                      </Show>

                      <Show IF={packageDetails?.TYPE === "quantity"}>
                        <>
                          <tr>
                            <td className="font-semibold text-gray-600">
                              Quantity:
                            </td>
                            <td>{packageDetails?.QUANTITY ?? "-"}</td>
                          </tr>
                          <tr>
                            <td className="font-semibold text-gray-600">
                              Remaining:
                            </td>
                            <td>
                              {packageDetails?.QUANTITY! -
                                packageDetails?.TOTAL_TRANSACTION_COUNT! >
                              0 ? (
                                <span className="text-green-600">
                                  {packageDetails?.QUANTITY! -
                                    packageDetails?.TOTAL_TRANSACTION_COUNT!}
                                </span>
                              ) : (
                                <span className="text-red-600">0</span>
                              )}
                            </td>
                          </tr>
                        </>
                      </Show>

                      <tr>
                        <td className="font-semibold text-gray-600">
                          Package Cost:
                        </td>
                        <td>
                          {packageDetails?.PACKAGE_COST
                            ? `${packageDetails.PACKAGE_COST} EUR`
                            : "-"}
                        </td>
                      </tr>
                      <tr>
                        <td className="font-semibold text-gray-600">Notes:</td>
                        <td>{packageDetails?.NOTES || "-"}</td>
                      </tr>
                      <tr>
                        <td className="font-semibold text-gray-600">Active:</td>
                        <td>
                          <span
                            className={`px-2 py-1 rounded ${
                              packageDetails?.IS_ACTIVE
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {packageDetails?.IS_ACTIVE ? "Active" : "Inactive"}
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td className="font-semibold text-gray-600">
                          Created At:
                        </td>
                        <td>
                          {packageDetails?.CREATED_AT
                            ? moment(packageDetails.CREATED_AT).format(
                                "MMMM D, YYYY h:mm A",
                              )
                            : "-"}
                        </td>
                      </tr>
                      <tr>
                        <td className="font-semibold text-gray-600">
                          Updated At:
                        </td>
                        <td>
                          {packageDetails?.UPDATED_AT
                            ? moment(packageDetails.UPDATED_AT).format(
                                "MMMM D, YYYY h:mm A",
                              )
                            : "-"}
                        </td>
                      </tr>
                      <Show IF={packageDetails?.TYPE === "amount"}>
                        <tr>
                          <td className="font-semibold text-gray-600">
                            Approx deliverable links:
                          </td>
                          <td>{packageDetails?.APPROX_NUMBER_OF_LINKS}</td>
                        </tr>
                      </Show>

                      <Show IF={packageDetails?.TYPE === "quantity"}>
                        <tr>
                          <td className="font-semibold text-gray-600">
                            Potential Revenue:
                          </td>
                          <td>{packageDetails?.POTENTIAL_REVENUE} EUR</td>
                        </tr>
                      </Show>

                      <tr>
                        <td className="font-semibold text-gray-600">
                          Potential Profit:
                        </td>
                        <td>{packageDetails?.POTENTIAL_PROFIT} EUR</td>
                      </tr>
                      <tr>
                        <td className="font-semibold text-gray-600">
                          Profit Margin:
                        </td>
                        <td>{packageDetails?.PROFIT_MARGIN} %</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="col-span-2">
                  <Show IF={!!packageDetails}>
                    <PublisherPackageChart
                      TOTAL_TRANSACTION_AMOUNT={Number(
                        packageDetails?.TOTAL_TRANSACTION_AMOUNT!,
                      )}
                      TOTAL_TRANSACTION_COUNT={Number(
                        packageDetails?.TOTAL_TRANSACTION_COUNT!,
                      )}
                      AMOUNT={Number(packageDetails?.AMOUNT ?? 0)}
                      PACKAGE_COST={Number(packageDetails?.PACKAGE_COST ?? 0)}
                      QUANTITY={Number(packageDetails?.QUANTITY ?? 0)}
                      TYPE={packageDetails?.TYPE!}
                    />
                  </Show>
                </div>
              </div>
            </>
          </Show>
        </div>

        {/* Transactions Table */}
        <div className="flex flex-col p-6 mt-8 self-stretch bg-white rounded-xl border border-gray-200 shadow-sm max-w-[1600px] mx-auto">
          <Show IF={transactionsLoading}>
            <div className="flex items-center justify-center py-12 h-[200px]">
              <Spin />
            </div>
          </Show>
          <Show IF={!transactionsLoading && transactions.length === 0}>
            <div className="flex flex-col gap-2 items-center justify-center py-12 h-[100px] text-gray-400">
              <span>No transactions found.</span>
              <IUProtected permissions={["PACKAGES-ALL-manage"]}>
                <Button
                  type="primary"
                  onClick={() => setCreateTransactionModalVisible(true)}
                >
                  Create Transaction
                </Button>
              </IUProtected>
            </div>
          </Show>
          <Show IF={!transactionsLoading && transactions.length > 0}>
            <>
              <div className="text-xl font-bold mb-6 text-gray-800 flex justify-between items-center">
                <div>Total Transactions: {transactionsTotalCount}</div>
                <div>
                  <Button
                    type="primary"
                    onClick={() => setCreateTransactionModalVisible(true)}
                  >
                    Create Transaction
                  </Button>
                </div>
              </div>
              <table className="w-full text-left border">
                <thead>
                  <tr className="border-b bg-gray-100">
                    <th className="text-gray-600 px-6 py-2">Domain</th>
                    <th className="text-gray-600 px-6 py-2">Sell Price</th>
                    <th className="text-gray-600 px-6 py-2">
                      Effective Cost
                    </th>
                    <th className="text-gray-600 px-6 py-2">Profit</th>
                    <th className="text-gray-600 px-6 py-2">Profit %</th>
                    <th className="text-gray-600 px-6 py-2">Created At</th>
                    <th className="text-gray-600 px-6 py-2">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transactionObj, index) => (
                    // eslint-disable-next-line react/no-array-index-key
                    <tr key={index} className="border-b hover:bg-gray-50">
                      <td className="px-6 py-3">
                        {transactionObj.DOMAIN || "-"}
                      </td>
                      <td className="px-6 py-3">
                        {transactionObj.SELL_PRICE + " EUR" || "-"}
                      </td>
                      <td className="px-6 py-3">
                        {transactionObj.EFFECTIVE_COST + " EUR" || "-"}
                      </td>
                      <td className="px-6 py-3">
                        {transactionObj.SELL_PRICE &&
                        transactionObj.EFFECTIVE_COST
                          ? (
                              transactionObj.SELL_PRICE -
                              transactionObj.EFFECTIVE_COST
                            ).toFixed(2) + " EUR"
                          : "-"}
                      </td>
                      <td className="px-6 py-3">
                        {transactionObj.SELL_PRICE &&
                        transactionObj.EFFECTIVE_COST
                          ? Math.round(
                              ((transactionObj.SELL_PRICE -
                                transactionObj.EFFECTIVE_COST) /
                                transactionObj.EFFECTIVE_COST) *
                                100,
                            ) + " %"
                          : "-"}
                      </td>
                      <td className="px-6 py-3">
                        {transactionObj.CREATED_AT
                          ? moment(transactionObj.CREATED_AT).format(
                              "MMMM D, YYYY h:mm A",
                            )
                          : "-"}
                      </td>
                      <td className="max-w-[300px] px-6 py-3">
                        <div className="overflow-hidden text-ellipsis whitespace-nowrap">
                          <Tooltip
                            title={transactionObj.NOTES || "-"}
                            open={
                              !!transactionObj.NOTES &&
                              transactionObj.NOTES.length > 30
                            }
                          >
                            <span>{transactionObj.NOTES || "-"}</span>
                          </Tooltip>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {/* Pagination starts */}
              <div className="px-6 pt-6 pb-2 flex justify-end items-center">
                <div className="flex justify-end items-center">
                  <Pagination
                    activePage={transactionsTablePage.current}
                    maxPages={Math.ceil(
                      transactionsTotalCount / transactionsTablePageSize,
                    )}
                    onPageChange={(currentPage: number) => {
                      transactionsTablePage.current = currentPage;
                      fetchTransactions();
                    }}
                  />
                </div>
              </div>
              {/* Pagination ends*/}
            </>
          </Show>
        </div>

        {/* Products Table */}
        <div className="flex flex-col p-6 mt-8 self-stretch bg-white rounded-xl border border-gray-200 shadow-sm max-w-[1600px] mx-auto">
          <Show IF={!loading && packageDetails?.ALL_PRODUCTS}>
            <div className="pb-6 text-gray-400 font-medium">
              This package applies to all products of the publisher.
            </div>
          </Show>

          <Show IF={domainsLoading}>
            <div className="flex items-center justify-center py-12 h-[200px]">
              <Spin />
            </div>
          </Show>
          <Show IF={!domainsLoading && domains.length === 0}>
            <div className="flex items-center flex-col gap-2 justify-center py-12 h-[100px] text-gray-400">
              <div> No products found.</div>
              <IUProtected permissions={["PACKAGES-ALL-manage"]}>
                <Button
                  type="primary"
                  onClick={() => setAddDomainModalVisible(true)}
                >
                  Add Domains
                </Button>
              </IUProtected>
            </div>
          </Show>
          <Show IF={!domainsLoading && domains.length > 0}>
            <>
              <Show IF={!!packageDetails && !packageDetails.ALL_PRODUCTS}>
                <div className="text-xl font-bold mb-6 text-gray-800 flex justify-between items-center">
                  <div>Total Domains: {domainsTotalCount}</div>
                  <IUProtected permissions={["PACKAGES-ALL-manage"]}>
                    <Button
                      type="primary"
                      onClick={() => setAddDomainModalVisible(true)}
                    >
                      Add Domain
                    </Button>
                  </IUProtected>
                </div>
              </Show>
              <table className="w-full text-left border">
                <thead className="border-b">
                  <tr className="bg-gray-100">
                    <th className=" text-gray-600 px-6 py-2">Domain</th>
                    <th className=" text-gray-600 p-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {domains.map((domainObj, index) => (
                    // eslint-disable-next-line react/no-array-index-key
                    <tr key={index} className="border-b hover:bg-gray-50">
                      <td className="w-[300px] truncate px-6 py-2">
                        <Link
                          href={`/admin/products/${domainObj.DOMAIN}`}
                          target="_blank"
                          className="text-blue-600"
                        >
                          {domainObj.DOMAIN || "-"}
                        </Link>
                      </td>

                      <td className="px-6 py-2 flex gap-2">
                        <Show
                          IF={!!packageDetails && !packageDetails.ALL_PRODUCTS}
                        >
                          <Popconfirm
                            title="Remove Domain"
                            description={
                              <>
                                Are you sure you want to remove{" "}
                                <span className="font-semibold">
                                  {domainObj.DOMAIN}
                                </span>{" "}
                                <br />
                                from this package?
                              </>
                            }
                            okText="Yes, Remove"
                            okType="danger"
                            cancelText="Cancel"
                            onConfirm={() =>
                              handleRemoveDomain(domainObj.DOMAIN)
                            }
                          >
                            <MinusCircleIcon className="w-5 h-5 cursor-pointer text-red-500 hover:text-red-700" />
                          </Popconfirm>
                        </Show>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {/* Pagination starts */}
              <div className="px-6 pt-6 pb-2 flex justify-end items-center">
                <div className="flex justify-end items-center">
                  <Pagination
                    activePage={domainsTablePage.current}
                    maxPages={Math.ceil(
                      domainsTotalCount / domainsTablePageSize,
                    )}
                    onPageChange={(currentPage: number) => {
                      domainsTablePage.current = currentPage;
                      fetchDomains();
                    }}
                  />
                </div>
              </div>
              {/* Pagination ends*/}
            </>
          </Show>
        </div>
      </AdminPageLayout>

      {packageDetails && (
        <CreatePackageTransactionModal
          open={createTransactionModalVisible}
          onCancel={() => setCreateTransactionModalVisible(false)}
          onSuccess={() => {
            setCreateTransactionModalVisible(false);
            fetchTransactions();
          }}
          packageId={packageDetails?.ID!}
          publisherId={packageDetails?.PUBLISHER_ID!}
          packageDetails={packageDetails!}
        />
      )}

      <AddPublisherPackageDomainModal
        open={addDomainModalVisible}
        onCancel={() => setAddDomainModalVisible(false)}
        onSuccess={() => {
          setAddDomainModalVisible(false);
          fetchDomains();
        }}
        packageId={packageDetails?.ID!}
        publisherId={packageDetails?.PUBLISHER_ID!}
      />
      {packageDetails && (
        <EditPublisherPackageModal
          open={editPackageModalVisible}
          onCancel={() => setEditPackageModalVisible(false)}
          onSuccess={() => {
            setEditPackageModalVisible(false);
            fetchData();
          }}
          packageData={packageDetails!}
        />
      )}
    </>
  );
}



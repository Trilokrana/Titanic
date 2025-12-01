"use client";

import Button from "@/components/Customized/Button";
import Input from "@/components/Customized/Input";
import Pagination from "@/components/Customized/Pagination";
import { PlusCircleIcon, SearchIcon } from "@/components/Icons";
import AdminPageLayout from "@/components/Layout/MainLayouts/AdminPageLayout";
import AddPublisherPackageModal from "@/components/Modals/Others/AddPublisherPackageModal";
import BasicMeta from "@/components/Others/BasicMeta";
import IUProtected from "@/components/Others/IUProtected";
import Show from "@/components/Others/Show";
import Axios from "@/utils/axios";
import { Select } from "antd";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const AdminPublisherPackagesPage = () => {
  const router = useRouter();
  const [addPackageModalOpen, setAddPackageModalOpen] = useState(false);
  const [packages, setPackages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [pageCount, setPageCount] = useState(1);
  const [search, setSearch] = useState("");
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [productOptions, setProductOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [selectedType, setSelectedType] = useState<string | undefined>(
    undefined,
  );
  const [selectedStatus, setSelectedStatus] = useState<boolean | undefined>(
    true,
  );
  const searchTimeout = useRef<NodeJS.Timeout | null>(null);
  const productSearchTimeout = useRef<NodeJS.Timeout | null>(null);

  const page = useRef(1);
  const pageSize = 15;

  const fetchPackages = async () => {
    try {
      setLoading(true);
      const { data } = await Axios.post(
        "/api/admin/publisher-package/get-packages",
        {
          search,
          page: page.current,
          pageSize,
          domains: selectedProducts,
          type: selectedType,
          isActive: selectedStatus,
        },
      );
      setPackages(data.data ?? []);
      setPageCount(Math.ceil(data.count / pageSize));
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error fetching packages:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProductOptions = async (searchValue: string) => {
    try {
      setProductOptions([]);
      setLoadingProducts(true);
      const { data } = await Axios.post(
        "/api/admin/publisher-package/get-product-options",
        {
          search: searchValue,
        },
      );
      setProductOptions(
        data.data?.map((product: any) => ({
          label: product.DOMAIN,
          value: product.DOMAIN,
        })) ?? [],
      );
    } catch {
      setProductOptions([]);
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }
    searchTimeout.current = setTimeout(() => {
      fetchPackages();
    }, 600);
    return () => {
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    fetchPackages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProducts, selectedType, selectedStatus]);

  const handleProductSearch = (searchValue: string) => {
    if (productSearchTimeout.current) {
      clearTimeout(productSearchTimeout.current);
    }
    productSearchTimeout.current = setTimeout(() => {
      fetchProductOptions(searchValue);
    }, 500);
  };

  useEffect(() => {
    fetchPackages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <AdminPageLayout>
        <BasicMeta title="Publisher Packages" />
        <div className="min-w-[1180px] flex flex-col self-stretch bg-white rounded-xl border border-gray-200 shadow-sm max-w-[1600px] mx-auto">
          <div className="flex flex-col px-6 pt-6 pb-3 w-full whitespace-nowrap">
            <div className="flex gap-1 max-md:flex-wrap">
              <div className="flex-1 flex gap-2 my-auto">
                <div className="text-lg font-semibold leading-7 text-gray-900">
                  Publisher Packages
                </div>
                <div className="flex items-center"></div>
              </div>
              <div className="flex gap-3 text-sm leading-5 text-slate-700">
                <IUProtected permissions={["PACKAGES-ALL-manage"]}>
                  <Button
                    onClick={() => {
                      setAddPackageModalOpen(true);
                    }}
                    className="h-[40px]"
                    icon={<PlusCircleIcon className="!stroke-white" />}
                    type="primary"
                  >
                    Add package
                  </Button>
                </IUProtected>

                <Input
                  allowClear
                  $height="40px"
                  value={search}
                  placeholder="Search"
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-[210px] px-[16px]"
                  prefix={<SearchIcon className="h-[20px] w-[20px]" />}
                />

                <Select
                  mode="multiple"
                  allowClear
                  showSearch
                  placeholder="Filter by products"
                  value={selectedProducts}
                  onChange={setSelectedProducts}
                  onSearch={handleProductSearch}
                  options={productOptions}
                  className="w-[220px]"
                  style={{ height: 40 }}
                  loading={loadingProducts}
                />
                <Select
                  allowClear
                  placeholder="Type"
                  value={selectedType}
                  onChange={setSelectedType}
                  options={[
                    { label: "Money", value: "quantity" },
                    { label: "Amount", value: "amount" },
                  ]}
                  className="w-[150px]"
                  style={{ height: 40 }}
                />

                <Select
                  allowClear
                  placeholder="Status"
                  value={selectedStatus}
                  onChange={setSelectedStatus}
                  options={[
                    { label: "Active", value: true },
                    { label: "Inactive", value: false },
                  ]}
                  className="w-[150px]"
                  style={{ height: 40 }}
                />
              </div>
            </div>
          </div>
          <div className="relative overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-[#475467] border-y">
                <tr>
                  <th scope="col" className="px-6 py-3 font-normal w-[200px]">
                    Package
                  </th>
                  <th scope="col" className="px-6 py-3 font-normal w-[200px]">
                    Publisher
                  </th>
                  <th scope="col" className="px-6 py-3 font-normal w-[200px]">
                    Publisher Email
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 font-normal whitespace-nowrap w-[100px]"
                  >
                    Domains
                  </th>
                  <th scope="col" className="px-6 py-3 font-normal w-[100px]">
                    Type
                  </th>
                  <th scope="col" className="px-6 py-3 font-normal w-[100px]">
                    Amount
                  </th>
                  <th scope="col" className="px-6 py-3 font-normal w-[100px]">
                    Quantity
                  </th>
                  <th scope="col" className="px-6 py-3 font-normal w-[100px]">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                <Show IF={loading}>
                  <tr className="bg-white border-b">
                    <td colSpan={8} className="px-6 py-4 text-center">
                      Loading...
                    </td>
                  </tr>
                </Show>
                <Show IF={!loading && packages.length === 0}>
                  <tr className="bg-white border-b">
                    <td colSpan={8} className="px-6 py-4 text-center">
                      No packages found
                    </td>
                  </tr>
                </Show>

                <Show IF={!loading && packages.length > 0}>
                  <>
                    {packages.map((pkg: any) => (
                      <tr
                        key={pkg.ID}
                        className="bg-white border-b cursor-pointer hover:bg-gray-50"
                        onClick={() => {
                          router.push(`/admin/publisher-packages/${pkg.ID}`);
                        }}
                      >
                        <td className="px-6 py-4">{pkg.PACKAGE_NAME}</td>
                        <td className="px-6 py-4">{pkg.COMPANY_NAME}</td>
                        <td className="px-6 py-4">{pkg.EMAIL}</td>
                        <td className="px-6 py-4">
                          {pkg.ALL_PRODUCTS ? "all" : pkg.DOMAIN_COUNT || 0}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {pkg.TYPE === "amount" ? "Money" : "Quantity"}
                        </td>
                        <td className="px-6 py-4">{pkg.AMOUNT ?? "-"}</td>
                        <td className="px-6 py-4">{pkg.QUANTITY ?? "-"}</td>
                        <td className="px-6 py-4">
                          {pkg.IS_ACTIVE ? (
                            <span className="text-green-500">Active</span>
                          ) : (
                            <span className="text-red-500">Inactive</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </>
                </Show>
              </tbody>
            </table>
          </div>

          <div className="px-6 pt-6 pb-2 flex justify-end items-center">
            <div className="flex justify-end items-center">
              <Pagination
                activePage={page.current}
                maxPages={pageCount}
                onPageChange={(currentPage: number) => {
                  page.current = currentPage;
                  fetchPackages();
                }}
              />
            </div>
          </div>
        </div>
      </AdminPageLayout>
      <AddPublisherPackageModal
        onSuccess={() => {
          setAddPackageModalOpen(false);
          fetchPackages();
        }}
        onCancel={() => {
          setAddPackageModalOpen(false);
        }}
        open={addPackageModalOpen}
      />
    </>
  );
};

export default AdminPublisherPackagesPage;



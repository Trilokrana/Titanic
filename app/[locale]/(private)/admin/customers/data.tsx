"use client";

import { Spinner } from "flowbite-react";
import { useEffect, useRef, useState } from "react";

import Pagination from "@/components/Customized/Pagination";
import CustomerSettingsModal from "@/components/Modals/Customer/CustomerSettingsModal";
import EditCustomerModal from "@/components/Modals/Customer/EditCustomerModal";
import CustomersFilters from "@/components/Others/CustomersFilters";
import CustomersTable from "@/components/Tables/CustomersTable";
import { ICustomerAdmin as ICustomer } from "@/types/customer";
import { IFilter } from "@/types/filter";
import Axios from "@/utils/axios";
import { formatCommas } from "@/utils/functions";
import { useMessage } from "@/hooks/useMessage";
import { ISort } from "@/types/sort";
import Button from "@/components/Customized/Button";
import { SyncOutlined, UserAddOutlined } from "@ant-design/icons";
import SyncStripeCustomerModal from "@/components/Modals/Others/SyncStripeCustomerModal";
import CreateCustomerModal from "@/components/Modals/Others/CreateCustomerModal";
import { useShared } from "@/context/SharedContext";
import IUProtected from "@/components/Others/IUProtected";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

export default function AdminCustomersPage() {
  const t = useTranslations("AdminCustomers");
  const { internalUser } = useShared();
  const message = useMessage();

  const searchParams = useSearchParams();
  const isFilterChanged = useRef(false);

  const [customers, setCustomers] = useState<ICustomer[]>([]);
  const [loading, setLoading] = useState(true);

  const [customerSettingsModalVisible, setCustomerSettingsModal] =
    useState(false);
  const [editCustomerModalVisible, setEditCustomerModalVisible] =
    useState(false);
  const [syncStripeCustomer, setSyncStripeCustomer] = useState(false);
  const [createCustomer, setCreateCustomer] = useState(false);

  const [selectedCustomer, setSelectedCustomer] = useState<ICustomer>(
    {} as ICustomer,
  );

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<IFilter[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortColumn, setSortColumn] = useState("CREATED_AT");
  const [sortDirection, setSortDirection] = useState<ISort>("ASC");

  const [pageSize] = useState(20);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [count, setCount] = useState(0);

  const toggleCustomerSettingsModal = () =>
    setCustomerSettingsModal(!customerSettingsModalVisible);
  const toggleEditCustomerModal = () =>
    setEditCustomerModalVisible(!editCustomerModalVisible);
  const toggleSyncStripeCustomer = () =>
    setSyncStripeCustomer(!syncStripeCustomer);
  const toggleCreateCustomer = () => setCreateCustomer(!createCustomer);

  const handleCreateCustomerSuccess = () => {
    fetchInitialData();
    setCreateCustomer(false);
  };

  const handleUpdate = (customer: ICustomer) => {
    setCustomers((curr) => {
      let index = curr.findIndex((c) => c.ID === customer.ID);
      if (index !== -1) {
        curr[index] = { ...curr[index], ...customer };

        if (selectedCustomer.ID === curr[index].ID) {
          setSelectedCustomer(curr[index]);
        }
      }
      return [...curr];
    });
  };

  const handleStatusChange = (customer: ICustomer) => {
    setCustomers((curr) => {
      let index = curr.findIndex((c) => c.ID === customer.ID);
      if (index !== -1) {
        curr[index] = customer;
      }
      return [...curr];
    });
    setSelectedCustomer({} as ICustomer);
    setCustomerSettingsModal(false);
  };

  const handleSettings = (customer: ICustomer) => {
    setSelectedCustomer(customer);
    toggleCustomerSettingsModal();
  };

  const handleEdit = (customer: ICustomer) => {
    setSelectedCustomer(customer);
    toggleEditCustomerModal();
  };

  const handleReset = () => {
    setSearch("");
  };

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      let dataToSend: any = {
        page,
        pageSize,
        search,
        filters,
        startDate,
        endDate,
        sortColumn,
        sortDirection,
      };

      const querySearch = searchParams.get("search");
      if (search) {
        dataToSend.search = search;
      } else if (querySearch) {
        dataToSend.search = querySearch;
      }

      const res = await Axios.post(
        internalUser.PERMISSIONS?.includes("CUSTOMERS-ALL-view")
          ? "/api/admin/customer/get-customers"
          : "/api/admin/customer/get-customers-mini",
        dataToSend,
      );

      setCount(res.data.count ?? 0);
      setPageCount(Math.ceil((res.data.count ?? 0) / pageSize) ?? 0);
      setCustomers(res.data.data as ICustomer[]);
      message.error("Admin customers fetched successfully!");
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (column: string) => {
    if (sortColumn !== column) {
      setSortColumn(column);
      setSortDirection("ASC");
    } else if (sortDirection === "DSC") {
      setSortColumn("CREATED_AT");
      setSortDirection("ASC");
    } else if (sortColumn === column) {
      setSortDirection("DSC");
    }
  };

  useEffect(() => {
    isFilterChanged.current = true;
    setPage(1);
  }, [filters, startDate, endDate, search]);

  useEffect(() => {
    if (isFilterChanged.current && page !== 1) return;
    const handler = setTimeout(() => {
      fetchInitialData();
    }, 500);

    return () => {
      clearTimeout(handler);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, startDate, endDate, search, page, sortColumn, sortDirection]);

  return (
    <>
      {selectedCustomer.STATUS && (
        <CustomerSettingsModal
          show={customerSettingsModalVisible}
          customer={selectedCustomer}
          onClose={toggleCustomerSettingsModal}
          onStatusChange={handleStatusChange}
        />
      )}

      {editCustomerModalVisible && (
        <EditCustomerModal
          open={editCustomerModalVisible}
          customer={selectedCustomer}
          onCancel={toggleEditCustomerModal}
          onUpdate={handleUpdate}
        />
      )}

      {syncStripeCustomer && (
        <SyncStripeCustomerModal
          open={syncStripeCustomer}
          onCancel={toggleSyncStripeCustomer}
        />
      )}

      {createCustomer && (
        <CreateCustomerModal
          open={createCustomer}
          onCancel={toggleCreateCustomer}
          onSuccess={handleCreateCustomerSuccess}
        />
      )}

      <div className="flex justify-between items-center">
        <div className="text-content text-22 font-medium leading-[38px]">
          {t("title")}
        </div>
        <div className="flex gap-3">
          <IUProtected permissions={["CUSTOMERS-ALL-manage"]}>
            <Button
              icon={<SyncOutlined className="stroke-content w-5" />}
              className="h-[40px] !text-content border-content opacity-60 hover:opacity-100"
              onClick={toggleSyncStripeCustomer}
            >
              {t("syncStripeCustomer")}
            </Button>
          </IUProtected>
          <IUProtected permissions={["CUSTOMERS-ALL-create_customer"]}>
            <Button
              icon={<UserAddOutlined className="stroke-content w-5" />}
              className="h-[40px] !text-content border-content opacity-60 hover:opacity-100"
              onClick={toggleCreateCustomer}
            >
              {t("createUser")}
            </Button>
          </IUProtected>
        </div>
      </div>

      <div className="border-[#DEE8F4] bg-white rounded-lg pb-5 mt-5">
        <div className="pt-6">
          <CustomersFilters
            onDaysRangeChange={(start, end) => {
              setStartDate(start);
              setEndDate(end);
            }}
            onFiltersChange={setFilters}
            onColFilterChange={setColumns}
            onSearch={setSearch}
            onReset={handleReset}
          />
        </div>

        <div>
          {loading ? (
            <div className="h-[200px] -full flex justify-center items-center">
              <Spinner />
            </div>
          ) : (
            <div className="relative">
              <div className="absolute w-full z-[2] top-0">
                <hr className="w-full absolute -top-[1px]" />
                <hr className="w-full absolute top-[44px]" />
              </div>
              <CustomersTable
                customers={customers}
                onSettings={handleSettings}
                onEdit={handleEdit}
                onSort={handleSort}
                activeSortColumn={sortColumn}
                displayColumns={columns}
              />
            </div>
          )}
          <hr />
        </div>

        <div className="px-6 pt-6 pb-2 flex justify-between items-center">
          <span>
            {count < pageSize ? count : pageSize} {t("of")}{" "}
            {formatCommas(count)}
          </span>

          <div className="flex justify-end items-center">
            <Pagination
              activePage={page}
              maxPages={pageCount}
              onPageChange={(val) => {
                isFilterChanged.current = false;
                setPage(val);
              }}
            />
          </div>
        </div>
      </div>
    </>
  );
}

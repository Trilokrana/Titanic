import Spinner from "@/components/Customized/Spinner";
import { useEffect, useState } from "react";

import Pagination from "@/components/Customized/Pagination";
import { ISort } from "@/types/sort";
import Axios from "@/utils/axios";
import { formatCommas } from "@/utils/functions";
import { message } from "antd";
import DeliverPressReleaseModal from "../Modals/OrderFlow/DeliverPressReleaseModal";
import PressReleaseOrderDetailsModal from "../Modals/OrderFlow/PressReleaseOrderDetailsModal";
import PressReleaseFulfillmentsTable from "../Tables/PressReleaseFulfillmentsTable";
import PressReleaseOrdersFiltersAdmin from "./PressReleaseOrdersFiltersAdmin";
import { IPressReleaseOrder } from "@/types/press-release";
import PressReleaseApproveContentModal from "../Modals/OrderFlow/PressReleaseApproveContentModal";

interface PressReleaseOrdersListProps {
  status:
    | "ALL"
    | "CUSTOMIZED"
    | "PROCEEDING"
    | "FINISHED"
    | "CANCELLED"
    | string;
}

export default function PressReleaseOrdersList({
  status,
}: PressReleaseOrdersListProps) {
  // orders
  const [orders, setOrders] = useState<IPressReleaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [copyMode, setCopyMode] = useState(false);
  const [selectedOrders, setSelectedOrders] = useState<IPressReleaseOrder[]>(
    []
  );

  // modals
  const [selectedOrder, setSelectedOrder] = useState<IPressReleaseOrder>(
    {} as IPressReleaseOrder
  );
  const [deliverOrderModalVisible, setDeliverOrderModalVisible] =
    useState(false);
  const [orderDetailsModalVisible, setOrderDetailsModalVisible] =
    useState(false);
  const [contentApprovalModalVisible, setContentApprovalModalVisible] =
    useState(false);

  // search & filters
  const [search, setSearch] = useState("");
  const [enableFilters, setEnableFilters] = useState(false);
  const [sortColumn, setSortColumn] = useState("CREATED_AT");
  const [sortDirection, setSortDirection] = useState<ISort>("ASC");

  // pagination
  const [pageSize] = useState(50);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [count, setCount] = useState(0);

  const handleReset = () => {
    setSearch("");
  };

  const toggle = (setState: any) => () => {
    setState((curr: boolean) => {
      if (curr) {
        setSelectedOrder({} as IPressReleaseOrder);
      }

      return !curr;
    });
  };

  const handleActions = (action: string, order: IPressReleaseOrder) => {
    setSelectedOrder(order);

    switch (action) {
      case "FINISH":
        toggle(setDeliverOrderModalVisible)();
        break;
      case "APPROVE_CONTENT":
        toggle(setContentApprovalModalVisible)();
        break;
      case "DETAILS":
        toggle(setOrderDetailsModalVisible)();
        break;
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

  const updateOrder = (updatedOrder: IPressReleaseOrder, refresh = false) => {
    if (refresh) {
      return setLoading(true);
    }

    setOrders((curr) => {
      let index = curr.findIndex((i) => i.ID === updatedOrder.ID);

      if (index !== -1) {
        curr[index] = updatedOrder;
      }

      return [...curr];
    });
    setSelectedOrder({} as IPressReleaseOrder);
  };

  const fetchInitialData = async () => {
    try {
      let { data, error, count } = await Axios.post(
        "/api/admin/press-release/get-fulfillments",
        {
          search,
          page,
          pageSize,
          status,
        }
      ).then((res) => res.data);

      if (!!error) {
        console.log(error);
        message.error(error.message);
        return;
      }

      setCount(count ?? 0);
      setPageCount(Math.ceil((count ?? 0) / pageSize) ?? 0);
      // @ts-ignore
      setOrders(data);

      if (!enableFilters) {
        setTimeout(() => {
          setEnableFilters(true);
        }, 1000);
      }
    } catch (err) {
      console.error(err);
      message.error("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  // useEffect
  // ---------

  useEffect(() => {
    setLoading(true);
  }, [page]);

  useEffect(() => {
    if (!loading && enableFilters) {
      setPage(1);
      setLoading(true);
    }
  }, [sortColumn, sortDirection]);

  useEffect(() => {
    if (!loading) setTimeout(() => setLoading(true), 1000);
  }, [search]);

  useEffect(() => {
    if (loading) fetchInitialData();
  }, [loading]);

  return (
    <div>
      <PressReleaseOrderDetailsModal
        open={orderDetailsModalVisible}
        order={selectedOrder}
        onCancel={toggle(setOrderDetailsModalVisible)}
      />
      {selectedOrder?.ID && (
        <DeliverPressReleaseModal
          order={selectedOrder}
          onDone={updateOrder}
          open={deliverOrderModalVisible}
          onCancel={toggle(setDeliverOrderModalVisible)}
        />
      )}
      <PressReleaseApproveContentModal
        order={selectedOrder}
        onDone={updateOrder}
        open={contentApprovalModalVisible}
        onCancel={toggle(setContentApprovalModalVisible)}
      />

      <div className="pt-3">
        <PressReleaseOrdersFiltersAdmin
          onSearch={setSearch}
          onReset={handleReset}
          onCopyModeChange={setCopyMode}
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
            <PressReleaseFulfillmentsTable
              selectedOrders={selectedOrders}
              onSelectedOrdersChange={setSelectedOrders}
              status={status}
              copyMode={copyMode}
              orders={orders}
              onAction={handleActions}
              onSort={handleSort}
              activeSortColumn={sortColumn}
            />
          </div>
        )}
        <hr />
      </div>

      {orders.length ? (
        <div className="px-6 pt-6 pb-2 flex justify-between items-center">
          <span>
            {count < pageSize ? count : pageSize} of {formatCommas(count)}
          </span>

          <div className="flex justify-end items-center">
            <Pagination
              activePage={page}
              maxPages={pageCount}
              onPageChange={setPage}
            />
          </div>
        </div>
      ) : (
        <></>
      )}
    </div>
  );
}

import Spinner from "@/components/Customized/Spinner";
import { useEffect, useState } from "react";

import Pagination from "@/components/Customized/Pagination";
import CancelOrderModal from "@/components/Modals/OrderFlow/CancelOrderModal";
import CompleteOrderModal from "@/components/Modals/OrderFlow/CompleteOrderModal";
import ProceedOrderModal from "@/components/Modals/OrderFlow/ProceedOrderModal";
import OrdersFiltersAdmin from "@/components/Orders/OrdersFiltersAdmin";
import FulfillmentsTable from "@/components/Tables/FulfillmentsTable";
import { IFulfillment } from "@/types/order";
import { ISort } from "@/types/sort";
import Axios from "@/utils/axios";
import { formatCommas } from "@/utils/functions";
import { App } from "antd";
import ApproveContentModal from "../Modals/OrderFlow/ApproveContentModal";
import UndoDeliveryModal from "../Modals/OrderFlow/UndoDeliveryModal";
import AdminDeliverOrderModalsView from "../Others/AdminDeliverOrderModalsView";
import SendNotRespondingMailModalVisible from "../Modals/OrderFlow/SendNotRespondingMailModalVisible";
import { useMessage } from "@/hooks/useMessage";

interface OrdersListProps {
  orderType: string;
  status:
    | "ALL"
    | "CUSTOMIZED"
    | "REJECTED"
    | "ALTERNATIVES"
    | "PROCEEDING"
    | "FINISHED"
    | "CANCELLED"
    | string;
}

export default function OrdersList({ orderType, status }: OrdersListProps) {
  const { modal } = App.useApp();
  const message = useMessage();
  // orders
  const [orders, setOrders] = useState<IFulfillment[]>([]);
  const [loading, setLoading] = useState(true);
  const [copyMode, setCopyMode] = useState(false);
  const [overdueMode, setOverdueMode] = useState(false);
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedOrders, setSelectedOrders] = useState<IFulfillment[]>([]);

  // modals
  const [selectedOrder, setSelectedOrder] = useState<IFulfillment>(
    {} as IFulfillment
  );
  const [orderModalVisible, setOrderModalVisible] = useState(false);
  const [cancelOrderModalVisible, setCancelOrderModalVisible] = useState(false);
  const [
    sendNotRespondingMailModalVisible,
    setSendNotRespondingMailModalVisible,
  ] = useState(false);
  //   const [deliverOrderModalVisible, setDeliverOrderModalVisible] =
  //     useState(false);
  const [deliverOrderModalsViewVisible, setDeliverOrderModalsViewVisible] =
    useState(false);
  const [undoDeliveryModalVisible, setUndoDeliveryModalVisible] =
    useState(false);
  const [contentApprovalModalVisible, setContentApprovalModalVisible] =
    useState(false);
  const [proceedOrderModalVisible, setProceedOrderModalVisible] =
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
        setSelectedOrder({} as IFulfillment);
      }

      return !curr;
    });
  };

  const handleAction = (action: string, order: IFulfillment) => {
    setSelectedOrder(order);

    switch (action) {
      case "DETAILS":
        toggle(setOrderModalVisible)();
        break;

      case "PROCEED":
        toggle(setProceedOrderModalVisible)();
        break;

      case "CANCEL":
        toggle(setCancelOrderModalVisible)();
        break;

      case "FINISH":
        toggle(setDeliverOrderModalsViewVisible)();
        break;

      case "UNDO_DELIVERY":
        toggle(setUndoDeliveryModalVisible)();
        break;

      case "APPROVE_CONTENT":
        toggle(setContentApprovalModalVisible)();
        break;

      case "SEND_NOT_RESPONDING_MAIL":
        handleSendNotRespondingMail(order);
        break;

      case "SEND_NOT_RESPONDING_MAIL_WITH_ALTERNATIVE":
        handleSendNotRespondingMailWithAlternative(order);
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

  const onBulkUpdate = () => {
    setLoading(true);
  };

  const handleSendNotRespondingMailWithAlternative = (order: IFulfillment) => {
    setSelectedOrder(order);
    setSendNotRespondingMailModalVisible(true);
  };

  const handleSendNotRespondingMail = async (order: IFulfillment) => {
    modal.confirm({
      title: "Send customer notification mail",
      content:
        "The Publisher has not responded for 7days+ since the Contacting Publisher step started. Do you want to send a notification mail about this to the customer?",
      okText: "Send",
      okType: "default",

      onCancel: () => {
        setSelectedOrder({} as IFulfillment);
      },
      onOk: async () => {
        let resp = await Axios.get(`/api/zapier/create-order-activity`, {
          params: {
            ACTIVITY_TYPE: "CONTACTING_PUBLISHER",
            ACTIVITY_STATUS: "ACTION_REQUIRED",
            ACTIVITY_REASON: "PUBLISHER_NOT_RESPONDING",
            ORDER_ID: order.ORDER_ID,
          },
        });

        if (resp.data?.length) {
          message.success("Email sent successfully!");
          setLoading(true);
        } else {
          message.error("Something went wrong!");
        }

        setSelectedOrder({} as IFulfillment);
      },
    });
  };

  const updateOrder = (updatedOrder: IFulfillment, refresh = false) => {
    if (refresh) {
      return setLoading(true);
    }

    setOrders((curr) => {
      let index = curr.findIndex((i) => i.DETAIL_ID === updatedOrder.DETAIL_ID);

      if (index !== -1) {
        curr[index] = updatedOrder;
      }

      return [...curr];
    });
    setSelectedOrder({} as IFulfillment);
  };

  const fetchInitialData = async () => {
    try {
      let { data, error, count } = await Axios.post(
        "/api/admin/get-fulfillments",
        {
          search,
          page,
          pageSize,
          status,
          overdueMode,
          orderType,
          sortColumn,
          sortDirection,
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
  }, [overdueMode, orderType, sortColumn, sortDirection]);

  useEffect(() => {
    if (!loading) setTimeout(() => setLoading(true), 1000);
  }, [search]);

  useEffect(() => {
    if (loading) fetchInitialData();
  }, [loading]);

  return (
    <div>
      <CompleteOrderModal
        open={orderModalVisible}
        order={selectedOrder}
        onCancel={toggle(setOrderModalVisible)}
        onCustomizeComplete={updateOrder}
      />
      <ProceedOrderModal
        order={selectedOrder}
        onDone={updateOrder}
        open={proceedOrderModalVisible}
        onCancel={toggle(setProceedOrderModalVisible)}
      />
      <ApproveContentModal
        order={selectedOrder}
        onDone={updateOrder}
        open={contentApprovalModalVisible}
        onCancel={toggle(setContentApprovalModalVisible)}
      />
      <CancelOrderModal
        order={selectedOrder}
        onDone={updateOrder}
        open={cancelOrderModalVisible}
        onCancel={toggle(setCancelOrderModalVisible)}
      />
      <SendNotRespondingMailModalVisible
        order={selectedOrder}
        onDone={updateOrder}
        open={sendNotRespondingMailModalVisible}
        onCancel={toggle(setSendNotRespondingMailModalVisible)}
      />
      {selectedOrder?.ID && deliverOrderModalsViewVisible && (
        <AdminDeliverOrderModalsView
          order={selectedOrder}
          onDone={(order) => updateOrder(order, true)}
          onCancel={toggle(setDeliverOrderModalsViewVisible)}
        />
      )}
      <UndoDeliveryModal
        order={selectedOrder}
        onDone={updateOrder}
        open={undoDeliveryModalVisible}
        onCancel={toggle(setUndoDeliveryModalVisible)}
      />

      <div className="pt-3">
        <OrdersFiltersAdmin
          onBulkUpdate={onBulkUpdate}
          selectedOrders={selectedOrders}
          onSelectedOrdersChange={setSelectedOrders}
          onSearch={setSearch}
          onReset={handleReset}
          onBulkModeChange={setBulkMode}
          onCopyModeChange={setCopyMode}
          onOverdueModeChange={setOverdueMode}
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
              <hr className="w-full absolute top-[44px] " />
            </div>
            <FulfillmentsTable
              selectedOrders={selectedOrders}
              onSelectedOrdersChange={setSelectedOrders}
              status={status}
              bulkMode={bulkMode}
              copyMode={copyMode}
              orders={orders}
              onAction={handleAction}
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

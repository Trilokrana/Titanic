import React, { useCallback, useEffect, useState } from "react";
import DeliverOrderModal from "../Modals/OrderFlow/DeliverOrderModal";
import Axios from "@/utils/axios";
import { message } from "antd";
import AddEditPublisherModal from "../Modals/OrderFlow/AddEditPublisherModal";
import DeliverLinkPackageOrderModal from "../Modals/OrderFlow/DeliverLinkPackageOrderModal";
import { IFulfillment } from "@/types/order";
import { ICompetitorData } from "@/types/portfolio";

interface IProps {
  order: IFulfillment;
  onDone: (order: IFulfillment) => void;
  onCancel: () => void;
}

const AdminDeliverOrderModalsView: React.FC<IProps> = ({
  order,
  onDone,
  onCancel,
}) => {
  // States
  const [currentModal, setCurrentModal] = useState<string>(
    "DELIVER_ORDER_MODAL"
  ); // DELIVER_ORDER_MODAL, ADD_PUBLISHER_MODAL, EDIT_PUBLISHER_MODAL

  const [isPublishersLoading, setIsPublishersLoading] =
    useState<boolean>(false);
  const [publishers, setPublishers] = useState<any[]>([]);
  const [publisherToEdit, setPublisherToEdit] = useState<any | null>(null);

  // Methods
  const fetchPublishers = useCallback(async () => {
    setIsPublishersLoading(true);
    try {
      const res = await Axios.post(
        "/api/admin/product-management/get-publishers",
        { domain: order?.PRODUCT, page: 1, limit: 1000 }
      );
      setPublishers(res.data.data);
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setIsPublishersLoading(false);
    }
  }, [order?.PRODUCT]);

  useEffect(() => {
    if (
      !order?.IS_FORENLINK &&
      !order?.IS_LINK_PACKAGE &&
      !order?.IS_COMMUNITY_MENTIONS &&
      !order?.IS_BRAND_MENTIONS
    ) {
      fetchPublishers();
    }
  }, [currentModal]);

  //  For Packages
  if (
    order.IS_FORENLINK ||
    order.IS_LINK_PACKAGE ||
    order.IS_COMMUNITY_MENTIONS ||
    order.IS_BRAND_MENTIONS
  ) {
    console.log("Rendering DeliverLinkPackageOrderModal for order:", order);
    return (
      <DeliverLinkPackageOrderModal
        order={order}
        onDone={onDone}
        onCancel={onCancel}
        open={true}
      />
    );
  }

  return (
    <>
      {order?.ID && (
        <DeliverOrderModal
          order={order}
          publishers={publishers}
          isPublishersLoading={isPublishersLoading}
          onDone={onDone}
          onFetchPublishers={fetchPublishers}
          setIsPublishersLoading={setIsPublishersLoading}
          setCurrentModal={setCurrentModal}
          setPublisherToEdit={setPublisherToEdit}
          onCancel={onCancel}
          open={currentModal === "DELIVER_ORDER_MODAL"}
        />
      )}
      {currentModal === "ADD_PUBLISHER_MODAL" && (
        <AddEditPublisherModal
          mode="ADD"
          domain={order?.PRODUCT}
          onDone={() => setCurrentModal("DELIVER_ORDER_MODAL")}
          onCancel={() => setCurrentModal("DELIVER_ORDER_MODAL")}
          cancelText="Back"
          open={currentModal === "ADD_PUBLISHER_MODAL"}
        />
      )}
      {currentModal === "EDIT_PUBLISHER_MODAL" && (
        <AddEditPublisherModal
          mode="EDIT"
          domain={order?.PRODUCT}
          publisherToEdit={publisherToEdit}
          onDone={() => setCurrentModal("DELIVER_ORDER_MODAL")}
          onCancel={() => setCurrentModal("DELIVER_ORDER_MODAL")}
          cancelText="Back"
          open={currentModal === "EDIT_PUBLISHER_MODAL"}
        />
      )}
    </>
  );
};

export default AdminDeliverOrderModalsView;

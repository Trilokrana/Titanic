import { CartIcon } from "@/components/Icons";
import { IOrder } from "@/types/order";
import { Link } from "@/i18n/routing";
import { useState } from "react";
import UpdateOrderEkModal from "../Modals/OrderFlow/UpdateOrderEkModal";
import ExpandableRow from "../Orders/ExpandableRow";
import LinkPackageRow from "../Orders/LinkPackageRow";
import { HeadCell, OrderTable, TableHead } from "../Orders/OrdersTable.style";

const Columns = [
  {
    name: "ID",
    key: "ID",
    width: "10%",
  },
  {
    name: "DATE",
    key: "DATE",
    width: "10%",
  },
  {
    name: "PRICE",
    key: "PRICE",
    width: "15%",
  },
  {
    name: "EXTRAS",
    key: "EXTRAS",
    width: "15%",
  },
  {
    name: "AAD PRICE",
    key: "AAD PRICE",
    width: "15%",
  },
  {
    name: "EK",
    key: "EK",
    width: "15%",
  },
  {
    name: "MARGIN (€)",
    key: "MARGIN",
    width: "15%",
  },
  {
    name: "MARGIN (%)",
    key: "MARGIN",
    width: "15%",
  },
  {
    name: "PRODUCT",
    key: "PRODUCT",
    width: "35%",
  },
  {
    name: "CUSTOMER",
    key: "CUSTOMER",
    width: "25%",
  },
  {
    name: "DUE ON",
    key: "DUE ON",
    width: "25%",
  },
  {
    name: "STATUS",
    key: "STATUS",
    width: "20%",
  },
  {
    name: "CUSTOMIZE PR PRODUCT",
    key: "CUSTOMIZE_PR_PRODUCT",
    width: "20%",
  },
];

export default function AdminOrdersTable({
  onCustomize,
  orders,
  onOrderUpdate,
  onStatusChange,
}: {
  orders: IOrder[];
  onCustomize: (order: IOrder, isPkg: any) => void;
  onOrderUpdate: (order: IOrder) => void;
  onStatusChange: () => void;
}) {
  const [expandedRowIndex, setExpandedRowIndex] = useState(-1);
  const [updateEKModal, setUpdateEkModal] = useState<{
    open: boolean;
    order: IOrder;
  }>({ open: false, order: {} as IOrder });

  const closeEkModal = () => {
    setUpdateEkModal({ order: {} as IOrder, open: false });
  };
  const handleEKDC = (order: IOrder) => {
    setUpdateEkModal({ order, open: true });
  };
  const handleEkUpdate = (order: IOrder) => {
    onOrderUpdate(order);
    closeEkModal();
  };

  return (
    <div className="px-[15px] overflow-x-auto overflow-y-hidden">
      <UpdateOrderEkModal
        open={updateEKModal.open}
        order={updateEKModal.order}
        onEkUpdated={handleEkUpdate}
        onCancel={closeEkModal}
      />

      <OrderTable>
        <colgroup>
          {Columns.map((col, index) => (
            <col key={index} style={{ width: col.width ?? "auto" }} />
          ))}
        </colgroup>

        <TableHead className="bg-white divide-y">
          {Columns.map((col, index) => (
            <HeadCell
              key={index}
              className={`rounded-none cursor-pointer ${
                false ? "bg-secondary" : "bg-white"
              }`}
            >
              <button className="flex items-center whitespace-nowrap">
                <span className={!!col.key ? "" : "sr-only"}>{col.name}</span>
              </button>
            </HeadCell>
          ))}
        </TableHead>
        {orders.map((order, index) =>
          order.IS_LINK_PACKAGE || order.IS_FORENLINK ? (
            <LinkPackageRow
              isAdmin
              key={index}
              index={index}
              order={order}
              onCustomize={(o) =>
                onCustomize(
                  o,
                  order.IS_LINK_PACKAGE ? "LINK_PACKAGE" : "FORENLINK"
                )
              }
              expanded={expandedRowIndex === index}
              onExpand={setExpandedRowIndex}
            />
          ) : (
            <ExpandableRow
              isAdmin
              key={index}
              index={index}
              order={order}
              onCustomize={(o) => onCustomize(o, "REGULAR")}
              expanded={expandedRowIndex === index}
              onExpand={setExpandedRowIndex}
              handleEKDC={handleEKDC}
              onStatusChange={() => onStatusChange()}
            />
          )
        )}
      </OrderTable>

      {!orders.length && (
        <div className="w-full h-[60vh] flex flex-col justify-center items-center">
          <img
            src="/assets/svg/Illustration-1.svg"
            className="h-[150px]"
            alt=""
          />

          <div className="text-[#4C4CC3] text-20 leading-[58px]">
            Hier erscheinen deine Buchungen.
          </div>
          <div className="max-w-[350px] text-14 text-center">
            Auf dieser Seite findest du deine Buchungsübersicht. Hier kannst du
            deine Buchungen personalisieren und den Bearbeitungsstatus einsehen.
          </div>

          <Link href="/contentlinks">
            <button className="w-[250px] h-[45px] text-16 flex items-center justify-center mt-6 font-semibold text-white bg-primary rounded-xl ">
              <CartIcon className="mr-2.5" />
              Angebote entdecken
            </button>
          </Link>
        </div>
      )}
    </div>
  );
}

import { IOrder } from "@/types/order";
import Axios from "@/utils/axios";
import { ModalProps, message } from "antd";
import { useEffect, useState } from "react";
import Input from "../../Customized/Input";
import Modal from "../../Customized/Modal";

interface UpdateOrderEkModalProps extends ModalProps {
  order: IOrder;
  onEkUpdated: (order: IOrder) => void;
}

export default function UpdateOrderEkModal({
  order,
  onEkUpdated,
  ...props
}: UpdateOrderEkModalProps) {
  const [saving, setSaving] = useState(false);
  const [ekInput, setEkInput] = useState(0);

  const updateEk = async () => {
    if (Number.isInteger(ekInput)) {
      await Axios.post("/api/admin/order/update-ek", {
        orderId: order.ID,
        EK: +ekInput,
      }).then((res) => {
        if (res.data?.data?.length) {
          message.success("EK Updated!");
          onEkUpdated({ ...order, EK: +ekInput });
        }
      });
    }
    setSaving(false);
  };

  useEffect(() => {
    setEkInput(order.EK);
  }, [order.EK]);

  useEffect(() => {
    if (saving) {
      updateEk();
    }
  }, [saving]);

  return (
    <Modal
      {...props}
      // width={600}
      styles={{ body: { padding: "16px 30px" } }}
      okType="primary"
      cancelButtonProps={{ className: "bg-[#F0F4F8] border-0" }}
      okButtonProps={{
        loading: saving,
        danger: true,
        className: "bg-[#369F17!important] hover:bg-[#369F17CC!important]",
      }}
      title={`Update EK #${order.ID}`}
      okText="Update"
      cancelText="Cancel"
      onOk={() => {
        if (+ekInput > 0) {
          setSaving(true);
        } else {
          message.info("Please enter a value!");
        }
      }}
    >
      <div className="grid grid-cols-2 gap-y-[12px] gap-x-[18px]">
        <div className="col-span-2">
          <div className="mb-2 block">
            <label htmlFor="EK" className="text-[15px] leading-24 text-dark1">
              EK{" "}
              <span className="text-12 opacity-60">
                ( This will be an order-level update only )
              </span>
            </label>
          </div>
          <Input
            type="number"
            id="EK"
            name="EK"
            placeholder="EK"
            className="text-14 py-2.5 w-full rounded-md border-gray-300 focus:border-gray-500 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
            value={ekInput}
            onChange={(e) => setEkInput(+e.target.value)}
          />
        </div>
      </div>
    </Modal>
  );
}

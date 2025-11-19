import { ICustomer } from "@/types/customer";
import Axios from "@/utils/axios";
import { message } from "antd";
import { cn } from "@/utils/cn";
import { ModalProps } from "flowbite-react";
import { Inter } from "next/font/google";
import { useEffect, useState } from "react";
import FormButton from "../../Customized/FormButton";
import PopupModal from "../Others/PopupModal";

const inter = Inter({ subsets: ["latin"] });

interface DeleteCustomerModalProps extends ModalProps {
  customer: ICustomer;
  onDelete: () => void;
}
export default function DeleteCustomerModal({
  customer,
  onDelete,
  ...props
}: DeleteCustomerModalProps) {
  const [loading, setLoading] = useState(false);

  const handleProceed = async () => {
    let { data } = await Axios.post("/api/admin/delete-user", {
      userId: customer.UUID,
    });

    if (!data?.status) {
      return message.error(data.message);
    }

    // @ts-ignore
    props?.onClose();
    message.success(data.message ?? "User deleted successfully!");
    setLoading(false);
    setTimeout(() => {
      onDelete();
    }, 1500);
  };

  useEffect(() => {
    if (loading) {
      handleProceed();
    }
  }, [loading]);

  return (
    <PopupModal
      open={props?.show}
      onClose={props.onClose}
      className="max-w-[400px!important]"
      noDivider
      header={
        <div className={cn("text-18 font-semibold ")}>Delete Customer</div>
      }
    >
      <div className="mt-5 text-14 text-gray-600">
        Are you sure you want to delete this customer?
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4">
        <button
          type="button"
          onClick={props.onClose}
          className="h-[45px] text-16 w-full font-semibold rounded-lg flex justify-center items-center bg-white text-gray-700 border border-[#D0D5DD] shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
        >
          Close
        </button>
        <FormButton
          loading={loading}
          type="submit"
          className="h-[45px] text-16 w-full font-semibold rounded-lg flex justify-center items-center bg-[#D92D20] text-white "
          onClick={() => setLoading(true)}
        >
          Confirm
        </FormButton>
      </div>
    </PopupModal>
  );
}

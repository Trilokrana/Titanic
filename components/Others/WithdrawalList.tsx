import Spinner from "@/components/Customized/Spinner";
import { useEffect, useState } from "react";

import { IWithdrawal } from "@/types/withdrawal";
import Axios from "@/utils/axios";
import { message } from "antd";
import WithdrawalTable from "../Tables/WithdrawalTable";

interface WithdrawalListProps {}

export default function WithdrawalList({}: WithdrawalListProps) {
  const [orders, setOrders] = useState<IWithdrawal[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInitialData = async () => {
    let { data, error, count } = await Axios.post(
      "/api/admin/get-withdrawals"
    ).then((res) => res.data);

    if (!!error) {
      console.log(error);
      return message.error(error.message);
    }

    // @ts-ignore
    setOrders(data);
    setLoading(false);
  };

  useEffect(() => {
    if (loading) fetchInitialData();
  }, [loading]);

  return (
    <div>
      {loading ? (
        <div className="h-[200px] -full flex justify-center items-center">
          <Spinner />
        </div>
      ) : (
        <div className="relative pt-3">
          <div className="absolute w-full z-[2] top-0">
            <hr className="w-full absolute -top-[1px]" />
            <hr className="w-full absolute top-[42px] border-outline-2" />
          </div>
          <WithdrawalTable data={orders} onUpdate={() => fetchInitialData()} />
        </div>
      )}
    </div>
  );
}

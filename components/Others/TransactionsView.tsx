import { IBalanceTransaction } from "@/types/balance";
import Axios from "@/utils/axios";
//import Spinner from "@/components/Customized/Spinner";import { useEffect, useState } from "react";
import TransactionTable from "../Tables/TransactionTable";
import TransactionFilters from "./TransactionFilters";
import { Spin } from "antd";
import { useEffect, useState } from "react";

interface TransactionsViewProps {}

export default function TransactionsView({}: TransactionsViewProps) {
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<IBalanceTransaction[]>([]);
  const [searchKeyword, setSearchKeyword] = useState<string>("");
  const [filteredTransactions, setFilteredTransactions] = useState<
    IBalanceTransaction[]
  >([]);

  const fetchTransactions = async () => {
    let { data, error } = await Axios.post(
      "/api/v2/customer/get-balance-transactions"
    ).then((res) => res.data);

    if (!!error) {
      return console.log(error);
    }

    setTransactions(data);
    setLoading(false);
  };

  useEffect(() => {
    if (loading) {
      fetchTransactions();
    }
  }, [loading]);

  useEffect(() => {
    if (searchKeyword !== null && transactions.length > 0) {
      const filtered = transactions.filter((transaction) =>
        Object.values(transaction).some(
          (value) =>
            value &&
            value.toString().toLowerCase().includes(searchKeyword.toLowerCase())
        )
      );
      setFilteredTransactions(filtered);
    } else {
      setFilteredTransactions(transactions);
    }
  }, [searchKeyword, transactions]);

  return (
    <div>
      <div className="p-[24px]">
        <TransactionFilters
          searchKeyword={searchKeyword}
          setSearchKeyword={setSearchKeyword}
        />
      </div>

      <div>
        {loading ? (
          <div className="h-[200px] flex justify-center items-center">
            <Spin />
          </div>
        ) : (
          <div className="relative">
            <div className="absolute w-full z-[2] top-0">
              <hr className="w-full absolute -top-[1px] border-outline-2" />
              {/* <hr className="w-full absolute top-[42px] border-outline-2" /> */}
            </div>
            <div className="overflow-x-hidden w-full max-w-[1380px]">
              <TransactionTable transactions={filteredTransactions} />
            </div>
          </div>
        )}

        <hr />
      </div>
    </div>
  );
}

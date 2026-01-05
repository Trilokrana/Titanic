import { IBalanceTransaction } from "@/types/balance";
import Axios from "@/utils/axios";
import Spinner from "@/components/Customized/Spinner";
import { useEffect, useState } from "react";
import TransactionTable from "../Tables/TransactionTable";
import TransactionFilters from "./TransactionFilters";
import CustomerBalanceManagementModal from "../Modals/Customer/CustomerBalanceManagementModal";
import { ICustomerAdmin as ICustomer } from "@/types/customer";
import { message } from "antd";

interface AdminTransactionsViewProps {
  customer: ICustomer;
  onCustomerUpdate: (updatedCustomer: ICustomer) => void;
}

export default function AdminTransactionsView({
  customer,
  onCustomerUpdate,
}: AdminTransactionsViewProps) {
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<IBalanceTransaction[]>([]);
  const [searchKeyword, setSearchKeyword] = useState<string>("");
  const [filteredTransactions, setFilteredTransactions] = useState<
    IBalanceTransaction[]
  >([]);

  const [
    customerBalanceManagementModalVisible,
    setCustomerBalanceManagementModalVisible,
  ] = useState(false); // false

  const fetchTransactions = async () => {
    try {
      const { data } = await Axios.post(
        "/api/admin/get-customer-balance-transactions",
        {
          customerId: customer.ID,
        }
      );

      setTransactions(data.transactions);
      setLoading(false);
    } catch (error: any) {
      message.error(error.message);
    }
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

  if (loading) {
    return (
      <div className="h-[200px] flex justify-center items-center">
        <Spinner />
      </div>
    );
  }

  return (
    <>
      <div className="p-[24px]">
        <TransactionFilters
          searchKeyword={searchKeyword}
          setSearchKeyword={setSearchKeyword}
          adminView={true}
          onManageBalanceClick={() =>
            setCustomerBalanceManagementModalVisible(true)
          }
        />
      </div>

      {transactions.length === 0 ? (
        <div className="relative">
          <div className="absolute w-full z-[2] top-0">
            <hr className="w-full absolute -top-[1px] border-outline-2" />
          </div>
          <div className="h-[200px] flex justify-center items-center">
            No transactions history found!
          </div>
        </div>
      ) : (
        <div>
          <div className="relative">
            <div className="absolute w-full z-[2] top-0">
              <hr className="w-full absolute -top-[1px] border-outline-2" />
              <hr className="w-full absolute top-[42px] border-outline-2" />
            </div>
            <div className="overflow-x-hidden w-full max-w-[1380px]">
              <TransactionTable
                transactions={filteredTransactions}
                adminView={true}
              />
            </div>
          </div>
          <hr />
        </div>
      )}

      <CustomerBalanceManagementModal
        customer={customer}
        open={customerBalanceManagementModalVisible}
        onCancel={() => setCustomerBalanceManagementModalVisible(false)}
        onSuccess={(updatedCustomer) => {
          setLoading(true);
          onCustomerUpdate(updatedCustomer);
        }}
      />
    </>
  );
}

"use client";

import {
  CheckIcon2,
  EuroCircleIcon,
  HourGlassIcon,
  XCircledIcon,
} from "@/components/Icons";
import {
  Cog8ToothIcon,
  ExclamationTriangleIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { Card } from "antd";
import Spinner from "@/components/Customized/Spinner";
import { useEffect, useState } from "react";
import CustomerSettingsModal from "@/components/Modals/Customer/CustomerSettingsModal";
import DeleteCustomerModal from "@/components/Modals/Customer/DeleteCustomerModal";
import { TrashButton } from "@/components/Others/CustomHovers";
import { ICustomerAdmin as ICustomer } from "@/types/customer";
import Axios from "@/utils/axios";
import { formatNumber } from "@/utils/functions";
import { useMessage } from "@/hooks/useMessage";
import moment from "moment";
import { Inter } from "next/font/google";
import { useRouter } from "@/i18n/routing";
import { useParams, useSearchParams } from "next/navigation";
import AdminTransactionsView from "@/components/Others/AdminTransactionsView";
import LoginLinkModal from "@/components/Modals/Customer/LoginLinkModal";
import { useShared } from "@/context/SharedContext";
import IUProtected from "@/components/Others/IUProtected";
import { useLocale, useTranslations } from "next-intl";

const inter = Inter({ subsets: ["latin"] });

export default function AdminCustomerDetailsPage() {
  const t = useTranslations("AdminCustomerDetails");
  const locale = useLocale();
  const { internalUser } = useShared();
  const router = useRouter();
  const params = useParams();
  const message = useMessage();

  const [customer, setCustomer] = useState({} as ICustomer);
  const [loading, setLoading] = useState(true);

  const [customerSettingsModalVisible, setCustomerSettingsModal] =
    useState(false);
  const [customerDeleteModalVisible, setCustomerDeleteModalVisible] =
    useState(false);

  const [loginLinkModalVisible, setLoginLinkModalVisible] = useState(false);

  const toggleCustomerSettingsModal = () =>
    setCustomerSettingsModal(!customerSettingsModalVisible);

  const toggleCustomerDeleteModal = () =>
    setCustomerDeleteModalVisible(!customerDeleteModalVisible);

  const toggleLoginLinkModal = () =>
    setLoginLinkModalVisible(!loginLinkModalVisible);

  const ID = params.customerId as string;

  const fetchInitialData = async () => {
    try {
      const response = await Axios.post(
        "/api/admin/general/get-customer-by-id",
        {
          customerId: ID,
        }
      ).then((res) => res.data);

      console.log("API Response:", response);

      if (Array.isArray(response)) {
        // Backend returned an array of customers
        setCustomer((response[0] ?? {}) as ICustomer);
      } else if (response?.data && Array.isArray(response.data)) {
        // Backend returned a wrapped response like { data: [...] }
        setCustomer((response.data[0] ?? {}) as ICustomer);
      } else if (response && (response as ICustomer).ID) {
        // Backend returned a single customer object
        setCustomer(response as ICustomer);
      } else if ((response as any)?.error) {
        console.log((response as any).error);
        return message.error((response as any).error.message);
      }

      setLoading(false);
    } catch (err: any) {
      message.error(err?.message || t("errors.fetchFailed"));
      setLoading(false);
    }
  };

  useEffect(() => {
    if (loading && !!ID) {
      fetchInitialData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, ID]);
  //console.log("param", params);

  return (
    <>
      <CustomerSettingsModal
        open={customerSettingsModalVisible}
        customer={customer}
        onCancel={toggleCustomerSettingsModal}
        onStatusChange={(updatedCustomer) => {
          setCustomer(updatedCustomer);
          toggleCustomerSettingsModal();
        }}
      />

      <DeleteCustomerModal
        customer={customer}
        open={customerDeleteModalVisible}
        onCancel={toggleCustomerDeleteModal}
        onDelete={() => {
          router.back();
        }}
      />

      <LoginLinkModal
        customer={customer}
        open={loginLinkModalVisible}
        onCancel={toggleLoginLinkModal}
      />

      <Card
        className="mt-8 shadow-none px-6 py-3"
        styles={{
          body: {
            padding: 24,
          },
        }}
      >
        {loading ? (
          <div className="h-[200px] -full flex justify-center items-center">
            <Spinner />
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center">
              <div className="flex gap-4">
                {customer?.STATUS === "CUSTOMER" ? (
                  <button className="w-[170px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-[#4BC34B] !text-white">
                    <CheckIcon2 className="h-[18px] w-[18px] mr-1.5" />
                    {t("status.customer")}
                  </button>
                ) : customer?.STATUS === "DEACTIVATED" ? (
                  <button className="w-[170px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-[#C34B4B] !text-white">
                    <ExclamationTriangleIcon className="h-[18px] w-[18px] mr-1.5" />
                    {t("status.deactivated")}
                  </button>
                ) : (
                  <button className="w-[170px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-[#4C4CC3] !text-white">
                    <HourGlassIcon className="h-[18px] w-[18px] mr-1.5" />
                    {t("status.registered")}
                  </button>
                )}

                <div className="text-content text-[30px] leading-[38px] font-semibold">
                  {customer?.ID}
                </div>

                <button className="h-[40px] w-[150px] rounded-md flex justify-start items-center text-content text-16 font-medium bg-secondary">
                  <EuroCircleIcon className="h-[20px] w-[20px] ml-3 mr-2.5" />

                  <span className="text-16 leading-24 font-semibold text-content">
                    {formatNumber(+customer?.SPENT, locale, true)} €
                  </span>
                </button>

                <IUProtected permissions={["CUSTOMERS-ALL-manage"]}>
                  <button
                    onClick={toggleCustomerSettingsModal}
                    className="h-[40px] w-[40px] rounded-md flex justify-center items-center text-content text-16 font-medium bg-secondary"
                  >
                    <Cog8ToothIcon className="h-[22px] w-[22px]" />
                  </button>
                </IUProtected>

                <IUProtected
                  permissions={["CUSTOMERS-ALL-generate_login_link"]}
                >
                  <button
                    onClick={toggleLoginLinkModal}
                    className="h-[40px] w-[120px] rounded-md flex justify-center items-center text-content text-16 font-medium bg-secondary"
                  >
                    {t("loginLink")}
                  </button>
                </IUProtected>

                <IUProtected permissions={["CUSTOMERS-ALL-delete_customer"]}>
                  {customer?.STATUS !== "CUSTOMER" && (
                    <TrashButton
                      onClick={toggleCustomerDeleteModal}
                      className="h-[40px] !w-[40px] bg-secondary"
                      icon={<TrashIcon className="!h-4 !w-4" />}
                    ></TrashButton>
                  )}
                </IUProtected>
              </div>

              <button
                className="h-[40px] w-[40px] rounded-md flex justify-center items-center text-content text-16 font-medium bg-secondary"
                onClick={router.back}
              >
                <XCircledIcon className="h-[20px] w-[20px]" />
              </button>
            </div>

            <div className={inter.className}>
              <div className="mt-10 mb-8 text-14 leading-20 font-semibold text-center text-gray-500 border-b border-gray-200 dark:text-gray-500 dark:border-gray-700">
                <ul className="flex flex-wrap -mb-px">
                  <li className="mr-2">
                    <span className="inline-block px-1 py-2 text-primary border-b-2 border-primary rounded-t-lg active dark:text-primary dark:border-primary">
                      {t("tabs.information")}
                    </span>
                  </li>
                </ul>
              </div>

              <div className="grid grid-cols-4 gap-6">
                {[
                  {
                    label: t("fields.fullName"),
                    value: customer?.FNAME + " " + customer?.LNAME,
                  },
                  {
                    label: t("fields.company"),
                    value: customer?.COMPANY,
                  },
                  {
                    label: t("fields.email"),
                    value: customer?.EMAIL,
                  },
                  {
                    label: t("fields.address"),
                    value: customer?.ADDRESS,
                  },
                  {
                    label: t("fields.location"),
                    value: `${customer?.CITY}, ${customer?.COUNTRY}`,
                  },
                  {
                    label: t("fields.vatId"),
                    value: customer?.VAT_ID?.length ? customer?.VAT_ID : " - ",
                  },
                  {
                    label: t("fields.registered"),
                    value: moment(customer?.CREATED_AT).format("DD.MM.YYYY"),
                  },
                  {
                    label: t("fields.domain"),
                    value: (
                      <a
                        target="_blank"
                        href={`http://${customer?.EMAIL?.split("@")?.[1]}`}
                        rel="noreferrer"
                      >
                        {customer?.EMAIL?.split("@")?.[1]}
                      </a>
                    ),
                  },
                ].map(({ label, value }, index) => (
                  <div key={index}>
                    <div className="text-14 leading-20 font-medium text-gray-500">
                      {label}
                    </div>
                    <div className="mt-2 text-16 leading-24 font-semibold text-content whitespace-pre-wrap">
                      {value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </Card>

      <IUProtected permissions={["CUSTOMERS-ALL-view_balance"]}>
        {customer?.ID && (
          <div className="bg-white rounded-[8px] mt-8 border">
            <AdminTransactionsView
              customer={customer}
              onCustomerUpdate={(updatedCustomer) =>
                setCustomer(updatedCustomer)
              }
            />
          </div>
        )}
      </IUProtected>
    </>
  );
}

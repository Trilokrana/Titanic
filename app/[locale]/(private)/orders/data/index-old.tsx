import OrdersView from "@/components/Orders/OrdersView";
import BasicMeta from "@/components/Others/BasicMeta";
import  { useLocale, useTranslations } from "next-intl";

export default function Orders() {
  const t = useTranslations("Orders");

  return (
    <div>
      <BasicMeta title={t("Orders")} url="/orders" />

      <div className="bg-white rounded-[8px] w-full">
        <OrdersView />
      </div>
    </div>
  );
}

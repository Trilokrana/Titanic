import { Tabs } from "antd";
import DisavowOrdersList from "../Orders/DisavowOrdersList";

export default function DisavowFulfillmentsView() {
  let OrderStatuses = ["ALL", "CUSTOMIZED", "FINISHED"];

  return (
    <div className="fulfillments-view border-[#DEE8F4] bg-white rounded-lg pb-5 mt-5">
      <Tabs
        tabBarStyle={{ padding: "0.5rem 1.5rem 0" }}
        items={OrderStatuses.map((item) => ({
          key: item,
          label: item,
          children: <DisavowOrdersList key={item} status={item} />,
        }))}
      />
    </div>
  );
}

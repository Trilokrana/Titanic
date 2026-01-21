import { Tabs } from "antd";
import PressReleaseOrdersList from "../Orders/PressReleaseOrdersList";

export default function PressReleaseFulfillmentsView() {
  let OrderStatuses = [
    "ALL",
    "CUSTOMIZED",
    "AWAITING APPROVAL",
    "CONTENT APPROVED",
    "FINISHED",
  ];

  return (
    <div className="fulfillments-view border-[#DEE8F4] bg-white rounded-lg pb-5 mt-5">
      <Tabs
        tabBarStyle={{ padding: "0.5rem 1.5rem 0" }}
        items={OrderStatuses.map((item) => ({
          key: item,
          label: item,
          children: <PressReleaseOrdersList key={item} status={item} />,
        }))}
      />
    </div>
  );
}

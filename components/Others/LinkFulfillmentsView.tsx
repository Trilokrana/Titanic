import { Select, Tabs } from "antd";
import React, { useState } from "react";
import OrdersList from "../Orders/OrdersList";

export default function LinkFulfillmentsView() {
  const [orderType, setOrderType] = useState<string>("");

  const handleOrderTypeChange = (val: string) => {
    setOrderType(val);
  };

  let OrderStatuses = [
    "ALL",
    "CUSTOMIZED",
    "CONTENT APPROVED",
    "REJECTED",
    "NOT RESPONDING",
    "ALTERNATIVES",
    "PROCEEDING",
    "FINISHED",
    "CANCELLED",
  ];

  return (
    <div className="fulfillments-view border-[#DEE8F4] bg-white rounded-lg pb-5 mt-5">
      <Tabs
        tabBarStyle={{ padding: "0.5rem 1.5rem 0" }}
        items={OrderStatuses.map((item) => ({
          key: item,
          label: item,
          children: (
            <OrdersList orderType={orderType} key={item} status={item} />
          ),
        }))}
        tabBarExtraContent={
          <Select
            value={orderType}
            variant="borderless"
            className="min-w-[180px]"
            onChange={handleOrderTypeChange}
            options={[
              { label: "Select Type", value: "" },
              { label: "Contentlink", value: "CONTENTLINK" },
              { label: "Linkpakete", value: "LINKPAKETE" },
              { label: "Forenlink", value: "FORENLINK" },
              { label: "Digital PR", value: "DIGITAL_PR" },
              { label: "Community Mentions", value: "COMMUNITY_MENTIONS" },
              { label: "Brand Mentions", value: "BRAND_MENTIONS" },
            ]}
            placeholder="Select Type"
          />
        }
      />
    </div>
  );
}

export const defaultEmailPreferences = {
  balance_withdrawal: true,
  order_cancelled: true,
  order_delivery: true,
  publisher_not_responding: true,
  content_approval: true,
  order_customization: true,
  alternative_confirmed: true,
  content_subscription: true,
  order_activity: true,
};

export const financialNotifications = [
  {
    key: "balance_withdrawal",
    title: "Balance Withdrawal",
    description: "A notification when your withdrawal has been processed.",
  },
];

export const orderStatusNotifications = [
  {
    key: "order_cancelled",
    title: "Order Cancelled",
    description: "A notification when an order is cancelled.",
  },
  {
    key: "order_delivery",
    title: "Order Delivered",
    description:
      "A notification when an order has been successfully delivered.",
  },
  {
    key: "order_activity",
    title: "Order Activity Update",
    description: "General updates on order-related activities.",
  },
];

export const contentPublisherNotifications = [
  {
    key: "publisher_not_responding",
    title: "Publisher Rejected",
    description: "A notification when the publisher has rejected the request.",
  },
  {
    key: "content_approval",
    title: "Content Approved",
    description: "A notification when content has been approved.",
  },
  {
    key: "order_customization",
    title: "Order Customization Requested",
    description: "A notification when customization is requested for an order.",
  },
  {
    key: "alternative_confirmed",
    title: "Alternative Confirmed",
    description: "A notification when an alternative option is confirmed.",
  },
];

export const subscriptionNotifications = [
  {
    key: "content_subscription",
    title: "Content Subscription Update",
    description: "Updates related to your content subscription.",
  },
];

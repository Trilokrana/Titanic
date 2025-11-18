export const statusColors: any = {
  COMPLETED: "#369F17",
  IN_PROGRESS: "#3E4FEA",
  ACTION_REQUIRED: "#B54708",
  PENDING: "#98A2B3",
};

export const ActivitySteps = {
  NORMAL: [
    "ORDER_PLACED",
    "CUSTOMIZATION",
    "CONTENT_CREATION",
    "CONTACTING_PUBLISHER",
    "PUBLISHED",
    "QUALITY_CONTROL",
    "ORDER_COMPLETED",
  ],
  TEXT_APPROVAL: [
    "ORDER_PLACED",
    "CUSTOMIZATION",
    "CONTENT_CREATION",
    "TEXT_APPROVAL",
    "CONTACTING_PUBLISHER",
    "PUBLISHED",
    "QUALITY_CONTROL",
    "ORDER_COMPLETED",
  ],
};

export const ActivityTooltips = {
  ORDER_PLACED: "Your inquiry has been received.",
  CUSTOMIZATION: "Customize your order so we can begin with the assignment.",
  CONTENT_CREATION:
    "Our team is creating a high-quality text that integrates your backlink.",
  TEXT_APPROVAL:
    "Have you ordered content approval? From now on, here you can release the text.",
  CONTACTING_PUBLISHER:
    "Your request is now being coordinated with the publisher to find the appropriate place for your article.",
  CONTACTING_PUBLISHER_ACTION_REQUIRED:
    "It happens that a publisher may not be able to publish. From now on, in this step, you can decide what you would like to do in this situation.",
  PUBLISHED:
    "Your backlink has been successfully published on the selected website.",
  QUALITY_CONTROL:
    "We are checking the quality of the content and the backlink to ensure everything meets your requirements.",
  ORDER_COMPLETED: "Order completed and delivered.",
};

export const ActivityConfigs = {
  ORDER_PLACED: {
    title: "Order Placement",
    tooltip: ActivityTooltips.ORDER_PLACED,
  },
  ORDER_PLACED_COMPLETED: {
    title: "Order Placement",
    tooltip: ActivityTooltips.ORDER_PLACED,
  },

  CUSTOMIZATION: {
    title: "Personalization",
    tooltip: ActivityTooltips.CUSTOMIZATION,
  },
  CUSTOMIZATION_ACTION_REQUIRED: {
    title: "Customize order",
    tooltip: ActivityTooltips.CUSTOMIZATION,
  },
  CUSTOMIZATION_COMPLETED: {
    title: "Personalization",
    tooltip: ActivityTooltips.CUSTOMIZATION,
  },

  CONTENT_CREATION: {
    title: "Content creation",
    tooltip: ActivityTooltips.CONTENT_CREATION,
  },
  CONTENT_CREATION_IN_PROGRESS: {
    title: "Content creation",
    tooltip: ActivityTooltips.CONTENT_CREATION,
  },
  CONTENT_CREATION_COMPLETED: {
    title: "Content creation",
    tooltip: ActivityTooltips.CONTENT_CREATION,
  },

  TEXT_APPROVAL: {
    title: "Content approval",
    tooltip: ActivityTooltips.TEXT_APPROVAL,
  },
  TEXT_APPROVAL_ACTION_REQUIRED: {
    title: "Text is ready for your approval",
    tooltip: ActivityTooltips.TEXT_APPROVAL,
  },
  TEXT_APPROVAL_COMPLETED: {
    title: "Content approval",
    tooltip: ActivityTooltips.TEXT_APPROVAL,
  },

  CONTACTING_PUBLISHER: {
    title: "Inquiry with Publisher",
    tooltip: ActivityTooltips.CONTACTING_PUBLISHER,
  },
  CONTACTING_PUBLISHER_IN_PROGRESS: {
    title: "Inquiry with Publisher",
    tooltip: ActivityTooltips.CONTACTING_PUBLISHER,
  },
  CONTACTING_PUBLISHER_COMPLETED: {
    title: "Inquiry with Publisher",
    tooltip: ActivityTooltips.CONTACTING_PUBLISHER,
  },
  CONTACTING_PUBLISHER_ACTION_REQUIRED_PUBLISHER_NOT_RESPONDING: {
    title: "Publisher does not respond",
    tooltip: ActivityTooltips.CONTACTING_PUBLISHER_ACTION_REQUIRED,
  },
  CONTACTING_PUBLISHER_COMPLETED_PUBLISHER_NOT_RESPONDING: {
    title: "Publisher does not respond",
    tooltip: ActivityTooltips.CONTACTING_PUBLISHER_ACTION_REQUIRED,
  },
  CONTACTING_PUBLISHER_ACTION_REQUIRED_PUBLISHER_REJECTED: {
    title: "Publisher: Request rejected",
    tooltip: ActivityTooltips.CONTACTING_PUBLISHER_ACTION_REQUIRED,
  },
  CONTACTING_PUBLISHER_COMPLETED_PUBLISHER_REJECTED: {
    title: "Publisher: Request rejected",
    tooltip: ActivityTooltips.CONTACTING_PUBLISHER_ACTION_REQUIRED,
  },

  PUBLISHED: {
    title: "Publication",
    tooltip: ActivityTooltips.PUBLISHED,
  },
  PUBLISHED_COMPLETED: {
    title: "Publication",
    tooltip: ActivityTooltips.PUBLISHED,
  },

  QUALITY_CONTROL: {
    title: "Quality control",
    tooltip: ActivityTooltips.QUALITY_CONTROL,
  },
  QUALITY_CONTROL_IN_PROGRESS: {
    title: "Quality control",
    tooltip: ActivityTooltips.QUALITY_CONTROL,
  },
  QUALITY_CONTROL_COMPLETED: {
    title: "Quality control",
    tooltip: ActivityTooltips.QUALITY_CONTROL,
  },

  ORDER_COMPLETED: {
    title: "Delivery",
    tooltip: ActivityTooltips.ORDER_COMPLETED,
  },
  ORDER_COMPLETED_COMPLETED: {
    title: "Delivery",
    tooltip: ActivityTooltips.ORDER_COMPLETED,
  },

  ORDER_CANCELLED: { title: "Cancelled" },
  ORDER_CANCELLED_COMPLETED: {
    title: "Cancelled",
    hideType: true,
    hideStep: true,
  },
  ORDER_CANCELLED_COMPLETED_PUBLISHER_NOT_RESPONDING: {
    title: "Cancelled",
    hideType: true,
    hideStep: true,
  },
  ORDER_CANCELLED_COMPLETED_PUBLISHER_REJECTED: {
    title: "Cancelled",
    hideType: true,
    hideStep: true,
  },
  ORDER_CANCELLED_COMPLETED_CANCELLED_BY_ADMIN: {
    title: "Cancelled",
    hideType: true,
    hideStep: true,
  },

  ALTERNATIVES_OFFERED: { title: "Alternative offered" },
  ALTERNATIVES_OFFERED_COMPLETED: { title: "Alternative offered" },
  CONFIRM_ALTERNATIVE: { title: "Confirm alternative" },
  CONFIRM_ALTERNATIVE_ACTION_REQUIRED: { title: "Confirm alternative" },
  CONFIRM_ALTERNATIVE_COMPLETED: { title: "Alternative confirmed" },
};

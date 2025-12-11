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
  ORDER_PLACED: "TOOLTIP_INQUIRY_RECEIVED",
  CUSTOMIZATION: "TOOLTIP_CUSTOMIZE_ORDER",
  CONTENT_CREATION: "TOOLTIP_CREATING_CONTENT",
  TEXT_APPROVAL: "TOOLTIP_TEXT_APPROVAL",
  CONTACTING_PUBLISHER: "TOOLTIP_PUBLISHER_COORDINATION",
  CONTACTING_PUBLISHER_ACTION_REQUIRED: "TOOLTIP_PUBLISHER_ACTION",
  PUBLISHED: "TOOLTIP_PUBLISHED_SUCCESS",
  QUALITY_CONTROL: "TOOLTIP_QUALITY_CHECK",
  ORDER_COMPLETED: "TOOLTIP_ORDER_COMPLETED",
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

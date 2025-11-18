import { GpayIcon, KlarnaIcon, PaypalIcon, VisaIcon } from "@/components/Icons";

export const PaymentMethods = [
  {
    label: "Visa",
    key: "visa",
    icon: <VisaIcon />,
  },
  {
    label: "PayPal",
    key: "paypal",
    icon: <PaypalIcon />,
  },
  {
    label: "Google Pay",
    key: "gpay",
    icon: <GpayIcon />,
  },
  {
    label: "Klarna",
    key: "klarna",
    icon: <KlarnaIcon />,
  },
];

import { Metadata } from "next";
import TwoFactorAuthPage from "./data";

export const metadata: Metadata = {
  title: "Einloggen bei Linkbroker",
  alternates: {
    canonical: "/two-factor-auth",
  },
};

export default function TwoFactorAuth() {
  return <TwoFactorAuthPage />;
}

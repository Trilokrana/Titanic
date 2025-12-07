import { Metadata } from "next";
import Register from "./data";

export const metadata: Metadata = {
  title: "Account erstellen",
  alternates: {
    canonical: "/register",
  },
};

export default function RegisterPage() {
  return <Register />;
}

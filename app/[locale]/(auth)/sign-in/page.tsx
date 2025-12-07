import { Metadata } from "next";
import SignInPage from "./data";

export const metadata: Metadata = {
  title: "Einloggen bei Linkbroker",
  alternates: {
    canonical: "/sign-in",
  },
};

export default function SignIn() {
  return <SignInPage />;
}

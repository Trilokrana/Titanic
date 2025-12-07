import { Metadata } from "next";
import ChooseBudget from "./data";

export const metadata: Metadata = {
  title: "Choose Budget",
  alternates: {
    canonical: "/choose-budget",
  },
};

export default function ChooseBudgetPage() {
  return <ChooseBudget />;
}

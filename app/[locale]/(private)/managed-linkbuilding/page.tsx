import { Metadata } from "next";
import Linkpakete from "./data";

export const metadata: Metadata = {
  title: "Premium Content",
  alternates: {
    canonical: "/managed-linkbuilding",
  },
};

export default function managedLinkBuildingPage() {
  return <Linkpakete />;
}

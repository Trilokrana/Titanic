import { Metadata } from "next";
import AcceptInvitePage from "./data";

export const metadata: Metadata = {
  title: "Accept Invite",
  alternates: {
    canonical: "/accept-invite",
  },
};

export default function AcceptInvite() {
  return <AcceptInvitePage />;
}

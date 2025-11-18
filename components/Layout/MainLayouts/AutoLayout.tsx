import { routes } from "@/utils/routes";
import NewPageLayout from "./NewPageLayout";

export default function AutoLayout({
  children,
  pathname,
}: {
  children: any;
  pathname: string;
}) {
  if (routes.dashboard.includes(pathname)) {
    return <NewPageLayout>{children}</NewPageLayout>;
  } else return children;
}

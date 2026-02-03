import { PermissionKey } from "@/types/internal-accounts";
import {
  AppstoreAddOutlined,
  AppstoreOutlined,
  BookOutlined,
  CheckCircleOutlined,
  ClusterOutlined,
  ContainerOutlined,
  DatabaseOutlined,
  DollarCircleOutlined,
  FileTextOutlined,
  PieChartOutlined,
  RadarChartOutlined,
  SettingOutlined,
  TeamOutlined,
  UserSwitchOutlined,
  UploadOutlined,
  FormOutlined,
  FileAddOutlined,
  InboxOutlined,
  CloudUploadOutlined,
  KeyOutlined,
  LockOutlined,
  FileSearchOutlined,
  FileOutlined,
} from "@ant-design/icons";
import { CloudArrowDownIcon } from "@heroicons/react/24/outline";
import { AntdIconProps } from "@ant-design/icons/lib/components/AntdIcon";

export type SidebarLink = {
  href: string;
  icon:
    | React.ForwardRefExoticComponent<
        Omit<AntdIconProps, "ref"> & React.RefAttributes<HTMLSpanElement>
      >
    | React.ComponentType<{ className?: string }>;
  label: string;
  active: boolean;
  badge?: string;
  permissions?: PermissionKey[];
};

export const useSidebarLinks = (
  isActive: (path: string) => boolean,
  userPermissions: PermissionKey[] = [],
  returnAll: boolean = false
) => {
  // --- Primary Sidebar Links ---
  const sidebarLinks: SidebarLink[] = [
    {
      href: "/admin/dashboard",
      icon: PieChartOutlined,
      label: "Dashboard",
      permissions: [
        "ANALYTICS-CUSTOMERS-overview",
        "ANALYTICS-CUSTOMERS-balance",
        "ANALYTICS-CUSTOMERS-behavior",
        "ANALYTICS-CUSTOMERS-performance",
        "ANALYTICS-INDUSTRY-revenue",
        "ANALYTICS-INDUSTRY-stats",
        "ANALYTICS-INDUSTRY-conversions",
        "ANALYTICS-PRODUCTS-popular",
      ],
      active: isActive("/admin/dashboard"),
    },
    {
      href: "/admin/linkfinder-new",
      icon: RadarChartOutlined,
      label: "LinkFinder",
      badge: "New",
      permissions: ["LINKFINDER-ALL-view"],
      active: isActive("/admin/linkfinder-new"),
    },
    {
      href: "/admin/customers",
      icon: TeamOutlined,
      label: "Customers",
      permissions: ["CUSTOMERS-ALL-view"],
      active: isActive("/admin/customers"),
    },
    {
      href: "/admin/orders",
      icon: FileTextOutlined,
      label: "Orders",
      permissions: ["ORDERS-ALL-view"],
      active: isActive("/admin/orders"),
    },
    {
      href: "/admin/fulfillments",
      icon: CheckCircleOutlined,
      label: "Fulfillments",
      permissions: ["FULFILLMENTS-ALL-view"],
      active: isActive("/admin/fulfillments"),
    },
    {
      href: "/admin/withdrawals",
      icon: DollarCircleOutlined,
      label: "Withdrawals",
      permissions: ["WITHDRAWALS-ALL-view"],
      active: isActive("/admin/withdrawals"),
    },
    {
      href: "/admin/batches",
      icon: DatabaseOutlined,
      label: "Batches",
      permissions: ["BATCH_UPLOAD-ALL-view"],
      active: isActive("/admin/batches"),
    },
    {
      href: "/admin/configs",
      icon: SettingOutlined,
      label: "Configs",
      permissions: ["CONFIGS-ALL-view"],
      active: isActive("/admin/configs"),
    },
    {
      href: "/admin/api-keys",
      icon: LockOutlined,
      label: "API Keys",
      permissions: ["API_KEYS-ALL-view"],
      active: isActive("/admin/api-keys"),
    },
    {
      href: "/admin/learninghub",
      icon: BookOutlined,
      label: "Learning Hub",
      permissions: ["LEARNINGHUB-ALL-view"],
      active: isActive("/admin/learninghub"),
    },
    {
      href: "/admin/access",
      icon: UserSwitchOutlined,
      label: "Access Control",
      permissions: ["USER_MANAGEMENT-ALL-view"],
      active: isActive("/admin/access"),
    },
    {
      href: "/admin/audit-logs",
      icon: FileSearchOutlined,
      label: "Audit Logs",
      permissions: ["USER_MANAGEMENT-ALL-manage"],
      active: isActive("/admin/audit-logs"),
    },
    {
      href: "/admin/resource-hub",
      icon: FileOutlined,
      label: "Resource Hub",
      // permissions: ["RESOURCE_HUB-ALL-view"],
      active: isActive("/admin/resource-hub"),
    },
    {
      href: "/admin/news",
      icon: FileTextOutlined,
      label: "News",
      active: isActive("/admin/news"),
    },
  ];

  // --- Catalog Group ---
  const catalogItems: SidebarLink[] = [
    {
      href: "/admin/products",
      label: "Products",
      icon: AppstoreAddOutlined,
      badge: "New",
      permissions: ["PRODUCTS-ALL-view"],
      active: isActive("/admin/products"),
    },
    {
      href: "/admin/publishers",
      label: "Publishers",
      icon: ClusterOutlined,
      badge: "New",
      permissions: ["PUBLISHERS-ALL-view"],
      active: isActive("/admin/publishers"),
    },
    {
      href: "/admin/publisher-packages",
      label: "Publisher Packages",
      icon: ContainerOutlined,
      badge: "New",
      permissions: ["PACKAGES-ALL-view"],
      active: isActive("/admin/publisher-packages"),
    },
  ];

  // --- Submissions Group ---
  const submissionItems: SidebarLink[] = [
    {
      href: "/admin/app-feedbacks",
      label: "App Feedbacks",
      icon: FormOutlined,
      active: isActive("/admin/app-feedbacks"),
      permissions: ["SUBMISSIONS-ALL-view"],
    },
    {
      href: "/admin/feature-requests",
      label: "Feature Requests",
      icon: FileAddOutlined,
      active: isActive("/admin/feature-requests"),
      permissions: ["SUBMISSIONS-ALL-view"],
    },
    {
      href: "/admin/domain-requests",
      label: "Domain Requests",
      icon: InboxOutlined,
      active: isActive("/admin/domain-requests"),
      permissions: ["SUBMISSIONS-ALL-view"],
    },
    {
      href: "/admin/batch-submission",
      label: "Publisher Batch",
      icon: CloudUploadOutlined,
      active: isActive("/admin/batch-submission"),
      permissions: ["SUBMISSIONS-ALL-view"],
    },
    {
      href: "/admin/domain-submission",
      label: "Publisher Domain",
      icon: UploadOutlined,
      active: isActive("/admin/domain-submission"),
      permissions: ["SUBMISSIONS-ALL-view"],
    },
  ];

  // --- Legacy Pages Group ---
  const legacyItems: SidebarLink[] = [
    {
      href: "/admin/old_products",
      label: "Products (Old)",
      icon: AppstoreOutlined,
      permissions: ["PRODUCTS-ALL-view"],
      active: isActive("/admin/old_products"),
    },
    {
      href: "/admin/linkfinder",
      label: "LinkFinder (Old)",
      icon: RadarChartOutlined,
      permissions: ["LINKFINDER-ALL-view"],
      active: isActive("/admin/linkfinder"),
    },
  ];

  // Skip filtering if explicitly requested
  if (returnAll) {
    return { sidebarLinks, catalogItems, submissionItems, legacyItems };
  }

  // --- Permission Filtering ---
  const filterByPerms = (links: SidebarLink[]) =>
    links.filter(
      (link) =>
        !link.permissions ||
        link.permissions.some((p) => userPermissions.includes(p))
    );

  return {
    sidebarLinks: filterByPerms(sidebarLinks),
    catalogItems: filterByPerms(catalogItems),
    submissionItems: filterByPerms(submissionItems),
    legacyItems: filterByPerms(legacyItems),
  };
};

/**
 * 🔗 Get first accessible page for a user
 */
export const getFirstAccessiblePage = (
  userPermissions: PermissionKey[]
): string => {
  const { sidebarLinks, catalogItems, submissionItems, legacyItems } =
    useSidebarLinks(() => false, userPermissions, true);

  const groups = [sidebarLinks, catalogItems, submissionItems, legacyItems];
  for (const group of groups) {
    for (const link of group) {
      const hasPermission =
        !link.permissions ||
        link.permissions.some((p) => userPermissions.includes(p));
      if (hasPermission) return link.href;
    }
  }
  return "/admin/dashboard";
};

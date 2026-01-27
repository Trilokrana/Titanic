"use client";

import {
  AiBadgeIcon,
  AnnouncementIcon,
  ChatIcon,
  DocumentIcon,
  FavouriteChartIcon,
  FoldersIcon,
  ForenlinksIcon,
  Home2Icon,
  LinkIcon,
  LinkSquareIcon,
  MessageTextIcon,
  RocketIcon,
  SignoutIcon,
  SliderHorizontalIcon,
  StarsIcon2,
  TaskSquareIcon,
} from "@/components/Icons";
import TrustpilotWidget from "@/components/Others/TrustpilotWidget";
import { useShared } from "@/context/SharedContext";
import {
  BriefcaseIcon,
  ChevronUpIcon,
  Cog6ToothIcon,
  DocumentTextIcon,
  GlobeAltIcon,
  NewspaperIcon,
  PresentationChartBarIcon,
  ShieldCheckIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";
import { Badge, Divider } from "antd";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { usePathname } from "@/i18n/routing";
import React, { useMemo, useCallback, useRef, useState } from "react";
import SidebarExtended from "./SidebarExtended";
import Show from "@/components/Others/Show";
import { UserSwitchOutlined } from "@ant-design/icons";
import clsx from "clsx";
import { useTheme } from "@/components/theme-provider";
import { hasRolePermission } from "@/utils/functions";

// Reusable Sidebar Link
interface SidebarLinkProps {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  active: boolean;
  collapsed: boolean;
  darkMode: boolean;
  onClick?: () => void;
  badge?: string;
  hidden?: boolean;
}

const SidebarLink: React.FC<SidebarLinkProps> = React.memo(
  ({
    href,
    icon: Icon,
    label,
    active,
    collapsed,
    darkMode,
    onClick,
    badge,
    hidden,
  }) => {
    const t = useTranslations("Sidebar");
    const linkContent = (
      <div
        className={clsx(
          "hover:bg-opacity-80 flex min-h-[40px] items-center gap-3 overflow-hidden rounded-[6px] px-[12px] transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844]",
          {
            "bg-white": active && !darkMode,
            "bg-[#1E2844]": active && darkMode,
            hidden,
          }
        )}
      >
        <div className="relative">
          <Icon
            className={clsx(
              "stroke-content transition-common h-[22px] w-[22px]",
              {
                "stroke-primary!": active,
              }
            )}
          />
          {badge && collapsed && (
            <span
              style={{
                position: "absolute",
                top: "-4px",
                right: "-4px",
                display: "inline-block",
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                backgroundColor: "#3E4FEA",
                border: "2px solid white",
                boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.1)",
              }}
            />
          )}
        </div>
        <div
          className={clsx(
            "text-content relative text-[14px] font-medium transition-all duration-20",
            {
              hidden: collapsed,
              "text-primary!": active,
            }
          )}
        >
          <Show IF={label === "Linkfinder"}>
            <div className="relative">
              {t("Linkfinder")}
              <AiBadgeIcon className="absolute top-[2px] -right-[22px]" />
            </div>
          </Show>
          <Show IF={label !== "Linkfinder"}>
            <span>{t(label)}</span>
          </Show>
        </div>
      </div>
    );
    return badge && !collapsed ? (
      <Badge.Ribbon text={badge}>
        <Link href={href} onClick={onClick}>
          {linkContent}
        </Link>
      </Badge.Ribbon>
    ) : (
      <Link href={href} onClick={onClick}>
        {linkContent}
      </Link>
    );
  }
);

interface CollapseItem {
  href: string;
  label: string;
  active: boolean;
  icon: React.ComponentType<{ className?: string }>;
  hidden?: boolean;
  badge?: string;
}
interface SidebarCollapsePanelProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  items: CollapseItem[];
  collapsed: boolean;
  darkMode: boolean;
  isActive: (path: string) => boolean;
  t: (key: string) => string;
  onClick?: () => void;
  activePanel: string;
  setActivePanel: React.Dispatch<React.SetStateAction<string>>;
  badge?: string;
}
const SidebarCollapsePanel: React.FC<SidebarCollapsePanelProps> = React.memo(
  ({
    icon: Icon,
    label,
    items,
    collapsed,
    darkMode,
    t,
    onClick,
    activePanel,
    setActivePanel,
    badge,
  }) => {
    const isOpen = !collapsed && activePanel === label;
    const handleHeaderClick = () => {
      if (collapsed) return;
      setActivePanel(isOpen ? "" : label);
    };

    const panelContent = (
      <div className="w-full">
        {/* Always render header/icon with fixed height */}
        <div
          className={clsx(
            "h-[40px] min-h-[40px] flex items-center justify-center rounded-[6px] cursor-pointer select-none hover:bg-[#ffffff80] dark:hover:bg-[#1E2844] hover:bg-opacity-80",
            { dark: darkMode }
          )}
          onClick={handleHeaderClick}
        >
          <div
            className={clsx("flex items-center gap-3 w-full px-[12px]", {
              "justify-center": collapsed,
            })}
          >
            <div className="relative">
              <Icon className="h-[22px] w-[22px] stroke-[1.5] stroke-content transition-common" />
              {badge && collapsed && (
                <span
                  style={{
                    position: "absolute",
                    top: "-4px",
                    right: "-4px",
                    display: "inline-block",
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    backgroundColor: "#3E4FEA",
                    border: "2px solid white",
                    boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.1)",
                  }}
                />
              )}
            </div>
            {!collapsed && (
              <span className="text-[14px] text-content font-medium transition-common relative whitespace-nowrap">
                {t(label)}
              </span>
            )}
            {/* Expand/collapse icon */}
            {!collapsed && (
              <ChevronUpIcon
                className={clsx("h-5 w-5 transition-all ml-auto", {
                  "rotate-0": isOpen,
                  "rotate-180": !isOpen,
                })}
              />
            )}
          </div>
        </div>
        {/* Only render panel content below header if expanded */}
        {isOpen && (
          <div className="flex flex-col gap-1 py-1">
            {items.map(
              ({
                href,
                label: itemLabel,
                active,
                hidden,
                icon: ItemIcon,
                badge: itemBadge,
              }) => {
                const itemContent = (
                  <div
                    className={clsx(
                      "min-h-[40px] rounded-[6px] flex items-center pl-[24px] px-[12px] gap-3 transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844] hover:bg-opacity-80",
                      {
                        "bg-white": active && !darkMode,
                        "bg-[#1E2844]": active && darkMode,
                        hidden,
                      }
                    )}
                  >
                    {ItemIcon && (
                      <ItemIcon
                        className={clsx(
                          "h-[20px] w-[20px] stroke-content transition-common",
                          { "!stroke-primary": active }
                        )}
                      />
                    )}
                    <span
                      className={clsx(
                        "text-[14px] text-content font-medium transition-common relative whitespace-nowrap",
                        {
                          "!text-primary": active,
                        }
                      )}
                    >
                      {t(itemLabel)}
                    </span>
                    {itemBadge && (
                      <span
                        style={{
                          display: "inline-block",
                          width: "7px",
                          height: "7px",
                          borderRadius: "50%",
                          backgroundColor: "#3E4FEA",
                          marginTop: "2px",
                        }}
                      />
                    )}
                  </div>
                );
                return (
                  <Link href={href} key={href} onClick={onClick}>
                    {itemContent}
                  </Link>
                );
              }
            )}
          </div>
        )}
      </div>
    );

    return badge && !collapsed ? (
      <Badge.Ribbon text={badge} className="bg-[#3E4FEA]! text-white!">
        {panelContent}
      </Badge.Ribbon>
    ) : (
      panelContent
    );
  }
);

const Sidebar = () => {
  const { customer, switchIntAccMode } = useShared();
  const { themeKey } = useTheme();
  const darkMode = themeKey === "dark";
  const t = useTranslations("Sidebar");
  const lang = useLocale();
  const pathname = usePathname();
  const normalizedPathname = useMemo(() => {
    if (!pathname) return "";
    return pathname.startsWith(`/${lang}`)
      ? pathname.slice(lang.length + 1)
      : pathname;
  }, [lang, pathname]);
  const [collapsed, setCollapsed] = useState(true); // Sidebar collapsed by default
  const [activePanel, setActivePanel] = useState<string>("Linkbuilding"); // Only one panel open at a time
  const {
    extendedSidebar,
    internalUser,
    setExtendedSidebar,
    setBecomePublisherModelOpen,
  } = useShared();
  const collapseTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const isActive = useCallback(
    (path: string) => normalizedPathname.startsWith(path),
    [normalizedPathname]
  );

  const handleMouseEnter = useCallback(() => {
    if (collapseTimeoutRef.current) clearTimeout(collapseTimeoutRef.current);
    setCollapsed(false);
    // setCollapsed(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    collapseTimeoutRef.current = setTimeout(() => setCollapsed(true), 20);
  }, []);

  const handleLinkClick = useCallback(() => {
    setCollapsed(true);
    setExtendedSidebar(false);
  }, [setExtendedSidebar]);

  // Memoize sidebar links - filter based on role
  const sidebarLinks = useMemo(() => {
    const allLinks = [
      {
        href: "/dashboard",
        icon: Home2Icon,
        label: "Dashboard",
        active: isActive("/dashboard"),
        requiredRole: "VIEWER" as const, // Everyone can access dashboard
      },
      {
        href: "/projects",
        icon: FoldersIcon,
        label: "Projects",
        active: isActive("/projects"),
        requiredRole: "VIEWER" as const, // Manager and Viewer can access
      },
      {
        href: "/orders",
        icon: TaskSquareIcon,
        label: "Orders",
        active: isActive("/orders"),
        requiredRole: "VIEWER" as const, // Manager and Viewer can access
      },
      {
        href: "/linkfinder-ai",
        icon: StarsIcon2,
        label: "Linkfinder",
        active: isActive("/linkfinder-ai"),
        requiredRole: "VIEWER" as const, // Manager and Viewer can access
      },
    ];

    // Filter links based on role permissions
    return allLinks.filter((link) =>
      hasRolePermission(customer, link.requiredRole)
    );
  }, [isActive, customer]);

  const linkbuildingItems = useMemo(() => {
    const allItems = [
      {
        href: "/backlinks",
        label: "Backlinks",
        active: isActive("/backlinks"),
        icon: LinkIcon,
        requiredRole: "ADMIN" as const,
      },
      {
        href: "/link-packages",
        label: "Link Packages",
        active: isActive("/link-packages"),
        icon: SliderHorizontalIcon,
        requiredRole: "ADMIN" as const,
      },
      {
        href: "/forumlinks",
        label: "Forumlinks",
        active: isActive("/forumlinks"),
        icon: ForenlinksIcon,
        requiredRole: "ADMIN" as const,
      },
      {
        href: "/managed-linkbuilding",
        label: "Managed Linkbuilding",
        active: isActive("/managed-linkbuilding"),
        icon: BriefcaseIcon,
        requiredRole: "ADMIN" as const,
      },
    ];

    // Filter items based on role permissions
    return allItems.filter((item) =>
      hasRolePermission(customer, item.requiredRole)
    );
  }, [isActive, customer]);

  const digitalPRItems = useMemo(() => {
    const allItems = [
      {
        href: "/advertorial",
        label: "Advertorials",
        active: isActive("/advertorial"),
        icon: NewspaperIcon,
        requiredRole: "ADMIN" as const,
      },
      {
        href: "/press-release",
        label: "Press Releases",
        active: isActive("/press-release"),
        icon: PresentationChartBarIcon,
        requiredRole: "ADMIN" as const,
      },
      //   {
      //     href: "/community-mentions",
      //     label: "Community Mentions",
      //     active: isActive("/community-mentions"),
      //     icon: MessageTextIcon,
      //     badge: "true",
      //   },
      //   {
      //     href: "/brand-mentions",
      //     label: "Brand Mentions",
      //     active: isActive("/brand-mentions"),
      //     icon: FavouriteChartIcon,
      //     badge: "true",
      //   },
    ];

    // Filter items based on role permissions
    return allItems.filter((item) =>
      hasRolePermission(customer, item.requiredRole)
    );
  }, [isActive, customer]);

  const otherServicesItems = useMemo(() => {
    const allItems = [
      {
        href: "/premium-content",
        label: "Content Writing",
        active: isActive("/premium-content"),
        icon: DocumentTextIcon,
        requiredRole: "ADMIN" as const,
      },
      {
        href: "/disavow",
        label: "Disavow",
        active: isActive("/disavow"),
        icon: ShieldCheckIcon,
        requiredRole: "ADMIN" as const,
      },
    ];

    // Filter items based on role permissions
    return allItems.filter((item) =>
      hasRolePermission(customer, item.requiredRole)
    );
  }, [isActive, customer]);

  return (
    <div>
      <div
        className={clsx(
          collapsed ? "w-[74px]" : "w-[256px] shadow-lg",
          "bg-secondary border-outline-1 scrollbar-hidden fixed z-50 flex h-screen flex-col overflow-y-auto border-r transition-all duration-200"
        )}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div
          className={clsx(
            "border-outline-1 flex min-h-[74px] items-center overflow-hidden border-b"
          )}
        >
          {/* Logo */}
          <Link href="/dashboard">
            <div
              className={clsx(
                "flex min-h-[40px] items-center gap-2 rounded-[6px]"
              )}
            >
              <img
                src={
                  darkMode
                    ? "/assets/svg/Linkbroker-Icon-Yellow.svg"
                    : "/assets/svg/Linkbroker-Icon-Blue.svg"
                }
                alt=""
                className={clsx("ml-[28px] h-[22px] w-[22px] stroke-[1.5]")}
              />
              <img
                src={
                  darkMode
                    ? "/assets/svg/logo-text-dark.svg"
                    : "/assets/svg/logo-text-blue.svg"
                }
                alt=""
                className={clsx("ml-[3px] h-[20px]", { hidden: collapsed })}
              />
            </div>
          </Link>
        </div>
        <div className="flex flex-1 flex-col justify-between">
          <div className="xxl:py-[24px] max-h-960:py-[12px] grid gap-[4px] overflow-hidden px-[16px] py-[8px]">
            {sidebarLinks.map((link) => (
              <SidebarLink
                key={link.href}
                {...link}
                collapsed={collapsed}
                darkMode={darkMode}
                onClick={handleLinkClick}
              />
            ))}
            {hasRolePermission(customer, "ADMIN") && (
              <Divider className="my-0.5! bg-foreground/30" />
            )}
            {linkbuildingItems.length > 0 && (
              <SidebarCollapsePanel
                icon={LinkSquareIcon}
                label="Linkbuilding"
                items={linkbuildingItems}
                collapsed={collapsed}
                darkMode={darkMode}
                isActive={isActive}
                t={t}
                activePanel={activePanel}
                setActivePanel={setActivePanel}
              />
            )}
            {digitalPRItems.length > 0 && (
              <SidebarCollapsePanel
                icon={AnnouncementIcon}
                label="Digital PR"
                items={digitalPRItems}
                collapsed={collapsed}
                darkMode={darkMode}
                isActive={isActive}
                t={t}
                activePanel={activePanel}
                setActivePanel={setActivePanel}
              />
            )}
            {otherServicesItems.length > 0 && (
              <SidebarCollapsePanel
                icon={DocumentIcon}
                label="SEO Services"
                items={otherServicesItems}
                collapsed={collapsed}
                darkMode={darkMode}
                isActive={isActive}
                t={t}
                activePanel={activePanel}
                setActivePanel={setActivePanel}
                badge="New"
              />
            )}
          </div>
          <div className="xxl:py-[24px] grid gap-[4px] overflow-hidden px-[16px] py-[8px]">
            <div className="xxl:h-[80px] ml-[2px] overflow-hidden px-[12px] transition-all">
              <TrustpilotWidget compact={collapsed} />
            </div>
            <div className="grid gap-[4px]">
              <SidebarLink
                href="/learninghub"
                icon={RocketIcon}
                label="Learninghub"
                active={isActive("/learninghub")}
                collapsed={collapsed}
                darkMode={darkMode}
                onClick={handleLinkClick}
                hidden={lang !== "de"}
              />
              <Show IF={hasRolePermission(customer, "ADMIN")}>
                <SidebarLink
                  href="/team"
                  icon={UsersIcon}
                  label="Team"
                  active={isActive("/team")}
                  collapsed={collapsed}
                  darkMode={darkMode}
                  onClick={handleLinkClick}
                  badge="New"
                />
              </Show>
              <Link
                href={"/support"}
                onClick={(e) => {
                  e.stopPropagation();
                  handleLinkClick();
                  setExtendedSidebar("support");
                }}
              >
                <div
                  className={clsx(
                    "hover:bg-opacity-80 flex min-h-[40px] items-center gap-3 rounded-[6px] px-[12px] transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844]",
                    {
                      "bg-white": extendedSidebar === "support" && !darkMode,
                      "bg-[#1E2844]": extendedSidebar === "support" && darkMode,
                    }
                  )}
                >
                  <ChatIcon
                    className={clsx(
                      "stroke-content transition-common h-[22px] w-[22px] stroke-[1.5]",
                      {
                        "stroke-primary!": extendedSidebar === "support",
                      }
                    )}
                  />
                  <span
                    className={clsx(
                      "text-content transition-common relative text-[14px] font-medium whitespace-nowrap",
                      {
                        hidden: collapsed,
                        "text-primary!": extendedSidebar === "support",
                      }
                    )}
                  >
                    {t("Support")}
                  </span>
                </div>
              </Link>
              <Show IF={hasRolePermission(customer, "ADMIN")}>
                <div
                  className={clsx(
                    "hover:bg-opacity-80 flex min-h-[40px] cursor-pointer items-center gap-3 rounded-[6px] px-[12px] transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844]"
                  )}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLinkClick();
                    setBecomePublisherModelOpen(true);
                  }}
                >
                  <GlobeAltIcon
                    className={clsx(
                      "stroke-content transition-common h-[22px] w-[22px] stroke-[1.5]"
                    )}
                  />
                  <span
                    className={clsx(
                      "text-content transition-common relative text-[14px] font-medium whitespace-nowrap",
                      { hidden: collapsed }
                    )}
                  >
                    {t("Become publisher")}
                  </span>
                </div>
              </Show>
              <Show IF={hasRolePermission(customer, "ADMIN")}>
                <Link
                  href={"/settings"}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLinkClick();
                    setExtendedSidebar("settings");
                  }}
                  className={clsx(
                    "hover:bg-opacity-80 flex min-h-[40px] cursor-pointer items-center gap-3 rounded-[6px] px-[12px] transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844]",
                    {
                      "bg-white": extendedSidebar === "settings" && !darkMode,
                      "bg-[#1E2844]":
                        extendedSidebar === "settings" && darkMode,
                    }
                  )}
                >
                  <Cog6ToothIcon
                    className={clsx(
                      "stroke-content transition-common h-[22px] w-[22px] stroke-[1.5]",
                      {
                        "stroke-primary!": extendedSidebar === "settings",
                      }
                    )}
                  />
                  <span
                    className={clsx(
                      "text-content transition-common relative text-[14px] font-medium",
                      {
                        hidden: collapsed,
                        "text-primary!": extendedSidebar === "settings",
                      }
                    )}
                  >
                    {t("Settings")}
                  </span>
                </Link>
              </Show>
            </div>

            <Show
              IF={customer?.IS_INTERNAL && !!customer?.LINKED_INTERNAL_ACCOUNT}
            >
              <div
                className={clsx(
                  "hover:bg-opacity-80 flex min-h-[40px] cursor-pointer items-center gap-3 overflow-hidden rounded-[6px] px-[14px] transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844]"
                )}
                onClick={() => switchIntAccMode("INTERNAL")}
              >
                <UserSwitchOutlined
                  size={22}
                  style={{
                    fontSize: 17,
                  }}
                  className={clsx("stroke-content transition-common")}
                />
                <div
                  className={clsx(
                    "text-content relative text-[14px] font-medium transition-all duration-20",
                    {
                      hidden: collapsed,
                    }
                  )}
                >
                  <span>{t("Switch Account")}</span>
                </div>
              </div>
            </Show>

            <div
              className={clsx(
                "hover:bg-opacity-80 mt-2 flex items-center gap-3 rounded-md px-3 transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844]",
                {
                  "min-h-12": !!!customer?.TEAM_NAME,
                  "min-h-16": !!customer?.TEAM_NAME,
                }
              )}
            >
              <Link href={"/sign-out"}>
                <SignoutIcon
                  className={clsx(
                    "stroke-content transition-common h-[22px] w-[22px] stroke-[1.5]"
                  )}
                />
              </Link>
              <Link
                href="/settings"
                className={clsx(
                  "text-14 transition-common relative leading-20 ",
                  {
                    hidden: collapsed,
                  }
                )}
              >
                {(() => {
                  // Use member info if available, otherwise fall back to customer info
                  const fname = customer?.MEMBER_FNAME || customer?.FNAME;
                  const lname = customer?.MEMBER_LNAME || customer?.LNAME;
                  const email = customer?.MEMBER_EMAIL || customer?.EMAIL;
                  const teamName = customer?.TEAM_NAME;

                  return (
                    <>
                      {(fname || lname) && (
                        <div className="text-[#515D6A] dark:text-[#8A8D95] font-semibold">
                          {[fname, lname].filter(Boolean).join(" ")}
                        </div>
                      )}
                      {teamName && (
                        <div className="-mt-1 text-[12px] text-[#8A8D95] dark:text-[#6B6B6C] font-medium">
                          {teamName}
                        </div>
                      )}
                      {email && (
                        <div className="font-medium text-[#515D6A] dark:text-[#8A8D95]">
                          {email}
                        </div>
                      )}
                    </>
                  );
                })()}
              </Link>
            </div>
          </div>
        </div>
      </div>
      <SidebarExtended collapsed={collapsed} />
    </div>
  );
};

export default Sidebar;

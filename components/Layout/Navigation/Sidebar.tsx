import {
  AiBadgeIcon,
  AnnouncementIcon,
  ChatIcon,
  DocumentIcon,
  FoldersIcon,
  ForenlinksIcon,
  Home2Icon,
  LinkIcon,
  LinkSquareIcon,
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
} from "@heroicons/react/24/outline";
import { Badge, Divider } from "antd";
import { cn } from "@/utils/cn";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { useRouter } from "@/i18n/routing";
import { usePathname } from "@/i18n/routing";
import React, { useMemo, useCallback, useRef, useState } from "react";
import styled from "styled-components";
import SidebarExtended from "./SidebarExtended";
import Show from "@/components/Others/Show";
import { UserSwitchOutlined } from "@ant-design/icons";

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
        className={cn(
          "hover:bg-opacity-80 flex min-h-[40px] items-center gap-3 overflow-hidden rounded-[6px] px-[12px] transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844]",
          {
            "bg-white": active && !darkMode,
            "bg-[#1E2844]": active && darkMode,
            hidden,
          },
        )}
      >
        <Icon
          className={cn("stroke-content transition-common h-[22px] w-[22px]", {
            "!stroke-primary": active,
          })}
        />
        <div
          className={cn(
            "text-content relative text-[14px] font-medium transition-all duration-20",
            {
              hidden: collapsed,
              "!text-primary": active,
            },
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
    return badge ? (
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
  },
);

interface CollapseItem {
  href: string;
  label: string;
  active: boolean;
  icon: React.ComponentType<{ className?: string }>;
  hidden?: boolean;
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
  }) => {
    const isOpen = !collapsed && activePanel === label;
    const handleHeaderClick = () => {
      if (collapsed) return;
      setActivePanel(isOpen ? "" : label);
    };
    return (
      <div className="w-full">
        {/* Always render header/icon with fixed height */}
        <div
          className={cn(
            "hover:bg-opacity-80 flex h-[40px] min-h-[40px] cursor-pointer items-center justify-center rounded-[6px] select-none hover:bg-[#ffffff80] dark:hover:bg-[#1E2844]",
            { dark: darkMode },
          )}
          onClick={handleHeaderClick}
        >
          <div
            className={cn("flex w-full items-center gap-3 px-[12px]", {
              "justify-center": collapsed,
            })}
          >
            <Icon className="stroke-content transition-common h-[22px] w-[22px] stroke-[1.5]" />
            {!collapsed && (
              <span className="text-content transition-common relative text-[14px] font-medium whitespace-nowrap">
                {t(label)}
              </span>
            )}
            {/* Expand/collapse icon */}
            {!collapsed && (
              <ChevronUpIcon
                className={cn("ml-auto h-5 w-5 transition-all", {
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
              ({ href, label: itemLabel, active, hidden, icon: ItemIcon }) => (
                <Link href={href} key={href} onClick={onClick}>
                  <div
                    className={cn(
                      "hover:bg-opacity-80 flex min-h-[40px] items-center gap-3 rounded-[6px] px-[12px] pl-[24px] transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844]",
                      {
                        "bg-white": active && !darkMode,
                        "bg-[#1E2844]": active && darkMode,
                        hidden,
                      },
                    )}
                  >
                    {ItemIcon && (
                      <ItemIcon
                        className={cn(
                          "stroke-content transition-common h-[20px] w-[20px]",
                          {
                            "stroke-primary": active,
                          },
                        )}
                      />
                    )}
                    <span
                      className={cn(
                        "text-content transition-common relative text-[14px] font-medium whitespace-nowrap",
                        {
                          "!text-primary": active,
                        },
                      )}
                    >
                      {t(itemLabel)}
                    </span>
                  </div>
                </Link>
              ),
            )}
          </div>
        )}
      </div>
    );
  },
);

const Sidebar = () => {
  const { customer, darkMode, switchIntAccMode } = useShared();
  const t = useTranslations("Sidebar");
  const lang = useLocale();
  const router = useRouter();
  const pathname = usePathname();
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
    (path: string) => pathname.includes(path),
    [pathname],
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

  // Memoize sidebar links
  const sidebarLinks = useMemo(
    () => [
      {
        href: "/dashboard",
        icon: Home2Icon,
        label: "Dashboard",
        active: isActive("/dashboard"),
      },
      {
        href: "/projects",
        icon: FoldersIcon,
        label: "Projects",
        active: isActive("/projects"),
      },
      {
        href: "/orders",
        icon: TaskSquareIcon,
        label: "Orders",
        active: isActive("/orders"),
      },
      {
        href: "/linkfinder-ai",
        icon: StarsIcon2,
        label: "Linkfinder",
        active: isActive("/linkfinder-ai"),
        badge: "New",
      },
    ],
    [isActive],
  );

  const linkbuildingItems = useMemo(
    () => [
      {
        href: "/backlinks",
        label: "Backlinks",
        active: isActive("/backlinks"),
        icon: LinkIcon,
      },
      {
        href: "/link-packages",
        label: "Link Packages",
        active: isActive("/link-packages"),
        icon: SliderHorizontalIcon,
      },
      {
        href: "/forumlinks",
        label: "Forumlinks",
        active: isActive("/forumlinks"),
        icon: ForenlinksIcon,
      },
      {
        href: "/managed-linkbuilding",
        label: "Managed Linkbuilding",
        active: isActive("/managed-linkbuilding"),
        icon: BriefcaseIcon,
      },
    ],
    [isActive],
  );

  const digitalPRItems = useMemo(
    () => [
      {
        href: "/advertorial",
        label: "Advertorials",
        active: isActive("/advertorial"),
        icon: NewspaperIcon,
      },
      {
        href: "/press-release",
        label: "Press Release",
        active: isActive("/press-release"),
        icon: PresentationChartBarIcon,
      },
    ],
    [isActive],
  );

  const otherServicesItems = useMemo(
    () => [
      {
        href: "/premium-content",
        label: "Content Writing",
        active: isActive("/premium-content"),
        icon: DocumentTextIcon,
      },
      {
        href: "/disavow",
        label: "Disavow",
        active: isActive("/disavow"),
        icon: ShieldCheckIcon,
      },
    ],
    [isActive],
  );
  return (
    <div>
      <div
        className={cn(
          collapsed ? "w-[74px]" : "w-[256px] shadow-lg",
          "bg-secondary border-outline-1 scrollbar-hidden fixed z-50 flex h-screen flex-col overflow-y-auto border-r transition-all duration-200",
        )}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div
          className={cn(
            "border-outline-1 flex min-h-[74px] items-center overflow-hidden border-b",
          )}
        >
          {/* Logo */}
          <Link href="/dashboard">
            <div
              className={cn(
                "flex min-h-[40px] items-center gap-2 rounded-[6px]",
              )}
            >
              <img
                src={
                  darkMode
                    ? "/assets/svg/Linkbroker-Icon-Yellow.svg"
                    : "/assets/svg/Linkbroker-Icon-Blue.svg"
                }
                alt=""
                className={cn("ml-[28px] h-[22px] w-[22px] stroke-[1.5]")}
              />
              <img
                src={
                  darkMode
                    ? "/assets/svg/logo-text-dark.svg"
                    : "/assets/svg/logo-text-blue.svg"
                }
                alt=""
                className={cn("ml-[3px] h-[20px]", { hidden: collapsed })}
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
            <span className="px-[4px]">
              <Divider className="my-[4px]" />
            </span>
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
            <SidebarCollapsePanel
              icon={DocumentIcon}
              label="Other services"
              items={otherServicesItems}
              collapsed={collapsed}
              darkMode={darkMode}
              isActive={isActive}
              t={t}
              activePanel={activePanel}
              setActivePanel={setActivePanel}
            />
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
              <Link
                href={"/support"}
                onClick={(e) => {
                  e.stopPropagation();
                  handleLinkClick();
                  setExtendedSidebar("support");
                }}
              >
                <div
                  className={cn(
                    "hover:bg-opacity-80 flex min-h-[40px] items-center gap-3 rounded-[6px] px-[12px] transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844]",
                    {
                      "bg-white": extendedSidebar === "support" && !darkMode,
                      "bg-[#1E2844]": extendedSidebar === "support" && darkMode,
                    },
                  )}
                >
                  <ChatIcon
                    className={cn(
                      "stroke-content transition-common h-[22px] w-[22px] stroke-[1.5]",
                      {
                        "!stroke-primary": extendedSidebar === "support",
                      },
                    )}
                  />
                  <span
                    className={cn(
                      "text-content transition-common relative text-[14px] font-medium whitespace-nowrap",
                      {
                        hidden: collapsed,
                        "!text-primary": extendedSidebar === "support",
                      },
                    )}
                  >
                    {t("Support")}
                  </span>
                </div>
              </Link>
              <div
                className={cn(
                  "hover:bg-opacity-80 flex min-h-[40px] cursor-pointer items-center gap-3 rounded-[6px] px-[12px] transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844]",
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  handleLinkClick();
                  setBecomePublisherModelOpen(true);
                }}
              >
                <GlobeAltIcon
                  className={cn(
                    "stroke-content transition-common h-[22px] w-[22px] stroke-[1.5]",
                  )}
                />
                <span
                  className={cn(
                    "text-content transition-common relative text-[14px] font-medium whitespace-nowrap",
                    { hidden: collapsed },
                  )}
                >
                  {t("Become publisher")}
                </span>
              </div>
              <Link
                href={"/settings"}
                onClick={(e) => {
                  e.stopPropagation();
                  handleLinkClick();
                  setExtendedSidebar("settings");
                }}
                className={cn(
                  "hover:bg-opacity-80 flex min-h-[40px] cursor-pointer items-center gap-3 rounded-[6px] px-[12px] transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844]",
                  {
                    "bg-white": extendedSidebar === "settings" && !darkMode,
                    "bg-[#1E2844]": extendedSidebar === "settings" && darkMode,
                  },
                )}
              >
                <Cog6ToothIcon
                  className={cn(
                    "stroke-content transition-common h-[22px] w-[22px] stroke-[1.5]",
                    {
                      "!stroke-primary": extendedSidebar === "settings",
                    },
                  )}
                />
                <span
                  className={cn(
                    "text-content transition-common relative text-[14px] font-medium",
                    {
                      hidden: collapsed,
                      "!text-primary": extendedSidebar === "settings",
                    },
                  )}
                >
                  {t("Settings")}
                </span>
              </Link>
            </div>

            <Show
              IF={customer?.IS_INTERNAL && !!customer?.LINKED_INTERNAL_ACCOUNT}
            >
              <div
                className={cn(
                  "hover:bg-opacity-80 flex min-h-[40px] cursor-pointer items-center gap-3 overflow-hidden rounded-[6px] px-[14px] transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844]",
                )}
                onClick={() => switchIntAccMode("INTERNAL")}
              >
                <UserSwitchOutlined
                  style={{
                    height: 22,
                    width: 22,
                  }}
                  className={cn(
                    "stroke-content transition-common h-[22px] w-[22px]",
                  )}
                />
                <div
                  className={cn(
                    "text-content relative text-[14px] font-medium transition-all duration-20",
                    {
                      hidden: collapsed,
                    },
                  )}
                >
                  <span>{t("Switch Account")}</span>
                </div>
              </div>
            </Show>

            <div
              className={cn(
                "hover:bg-opacity-80 mt-2 flex min-h-12 items-center gap-3 rounded-md px-3 transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844]",
              )}
            >
              <Link href={"/sign-out"}>
                <SignoutIcon
                  className={cn(
                    "stroke-content transition-common h-[22px] w-[22px] stroke-[1.5]",
                  )}
                />
              </Link>
              <Link
                href="/settings"
                className={cn(
                  "text-14 transition-common relative leading-20 text-[#515D6A] dark:text-[#8A8D95]",
                  {
                    hidden: collapsed,
                  },
                )}
              >
                <div className="font-semibold">
                  {customer?.FNAME + " " + customer?.LNAME}
                </div>
                <div className="font-medium">{customer?.EMAIL}</div>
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

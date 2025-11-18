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
import clsx from "clsx";
import useTranslation from "next-translate/useTranslation";
import Link from "next/link";
import { useRouter } from "next/router";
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
    const { t } = useTranslation("global");
    const linkContent = (
      <div
        className={clsx(
          "min-h-[40px] rounded-[6px] flex items-center px-[12px] gap-3 transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844] hover:bg-opacity-80 overflow-hidden",
          {
            "bg-white": active && !darkMode,
            "bg-[#1E2844]": active && darkMode,
            hidden,
          }
        )}
      >
        <Icon
          className={clsx(
            "h-[22px] w-[22px] stroke-content transition-common",
            { "!stroke-primary": active }
          )}
        />
        <div
          className={clsx(
            "text-[14px] text-content font-medium transition-all duration-20 relative",
            {
              hidden: collapsed,
              "!text-primary": active,
            }
          )}
        >
          <Show IF={label === "Linkfinder"}>
            <div className="relative">
              {t("Linkfinder")}
              <AiBadgeIcon className="absolute -right-[22px] top-[2px]" />
            </div>
          </Show>
          <Show IF={label !== "Linkfinder"}>
            <span>{t(label)}</span>
          </Show>
        </div>
      </div>
    );
    return (
      <Link href={href} onClick={onClick}>
        {badge ? (
          <Badge.Ribbon text={badge}>{linkContent}</Badge.Ribbon>
        ) : (
          linkContent
        )}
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
            <Icon className="h-[22px] w-[22px] stroke-[1.5] stroke-content transition-common" />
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
              ({ href, label: itemLabel, active, hidden, icon: ItemIcon }) => (
                <Link href={href} key={href} onClick={onClick}>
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
                  </div>
                </Link>
              )
            )}
          </div>
        )}
      </div>
    );
  }
);

const Sidebar = () => {
  const { customer, darkMode, switchIntAccMode } = useShared();
  const { t, lang } = useTranslation("global");
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(true); // Sidebar collapsed by default
  const [activePanel, setActivePanel] = useState<string>("Linkbuilding"); // Only one panel open at a time
  const { extendedSidebar, setExtendedSidebar, setBecomePublisherModelOpen } =
    useShared();
  const collapseTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const isActive = useCallback(
    (path: string) => router.pathname.startsWith(path),
    [router.pathname]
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
        label: t("Dashboard"),
        active: isActive("/dashboard"),
      },
      {
        href: "/projects",
        icon: FoldersIcon,
        label: t("Projects"),
        active: isActive("/projects"),
      },
      {
        href: "/orders",
        icon: TaskSquareIcon,
        label: t("Orders"),
        active: isActive("/orders"),
      },
      {
        href: "/linkfinder-ai",
        icon: StarsIcon2,
        label: t("Linkfinder"),
        active: isActive("/linkfinder-ai"),
        badge: "New",
      },
    ],
    [t, isActive]
  );

  // Collapse panels data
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
    [isActive]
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
    [isActive]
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
    [isActive]
  );

  return (
    <div>
      <div
        className={clsx(
          collapsed ? "w-[74px]" : "w-[256px] shadow-lg",
          "bg-secondary flex flex-col h-screen transition-all duration-200 fixed z-50 border-r border-outline-1 overflow-y-auto scrollbar-hidden"
        )}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div
          className={clsx(
            "border-b border-outline-1 min-h-[74px] flex items-center overflow-hidden"
          )}
        >
          {/* Logo */}
          <Link href="/dashboard">
            <div
              className={clsx(
                "min-h-[40px] rounded-[6px] flex items-center gap-2"
              )}
            >
              <img
                src={
                  darkMode
                    ? "/assets/svg/Linkbroker-Icon-Yellow.svg"
                    : "/assets/svg/Linkbroker-Icon-Blue.svg"
                }
                alt=""
                className={clsx("h-[22px] w-[22px] stroke-[1.5] ml-[28px]")}
              />
              <img
                src={
                  darkMode
                    ? "/assets/svg/logo-text-dark.svg"
                    : "/assets/svg/logo-text-blue.svg"
                }
                alt=""
                className={clsx("h-[20px] ml-[3px]", { hidden: collapsed })}
              />
            </div>
          </Link>
        </div>
        <div className="flex flex-col flex-1 justify-between">
          <div className="grid gap-[4px] px-[16px] py-[8px] xxl:py-[24px] max-h-960:py-[12px] overflow-hidden">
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
          <div className="grid gap-[4px] px-[16px] py-[8px] xxl:py-[24px] overflow-hidden ">
            <div className="xxl:h-[80px] px-[12px] ml-[2px] transition-all overflow-hidden">
              <TrustpilotWidget compact={collapsed} />
            </div>
            <div className="grid gap-[4px]">
              <SidebarLink
                href="/learninghub"
                icon={RocketIcon}
                label={t("Learninghub")}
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
                  className={clsx(
                    "min-h-[40px] rounded-[6px] flex items-center px-[12px] gap-3 transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844] hover:bg-opacity-80",
                    {
                      "bg-white": extendedSidebar === "support" && !darkMode,
                      "bg-[#1E2844]": extendedSidebar === "support" && darkMode,
                    }
                  )}
                >
                  <ChatIcon
                    className={clsx(
                      "h-[22px] w-[22px] stroke-[1.5] stroke-content transition-common",
                      {
                        "!stroke-primary": extendedSidebar === "support",
                      }
                    )}
                  />
                  <span
                    className={clsx(
                      "text-[14px] text-content font-medium transition-common relative whitespace-nowrap",
                      {
                        hidden: collapsed,
                        "!text-primary": extendedSidebar === "support",
                      }
                    )}
                  >
                    {t("Support")}
                  </span>
                </div>
              </Link>
              <div
                className={clsx(
                  "cursor-pointer min-h-[40px] rounded-[6px] flex items-center px-[12px] gap-3 transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844] hover:bg-opacity-80"
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  handleLinkClick();
                  setBecomePublisherModelOpen(true);
                }}
              >
                <GlobeAltIcon
                  className={clsx(
                    "h-[22px] w-[22px] stroke-[1.5] stroke-content transition-common"
                  )}
                />
                <span
                  className={clsx(
                    "text-[14px] text-content font-medium transition-common relative whitespace-nowrap",
                    { hidden: collapsed }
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
                className={clsx(
                  "min-h-[40px] rounded-[6px] cursor-pointer flex items-center px-[12px] gap-3 transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844] hover:bg-opacity-80",
                  {
                    "bg-white": extendedSidebar === "settings" && !darkMode,
                    "bg-[#1E2844]": extendedSidebar === "settings" && darkMode,
                  }
                )}
              >
                <Cog6ToothIcon
                  className={clsx(
                    "h-[22px] w-[22px] stroke-[1.5] stroke-content transition-common",
                    {
                      "!stroke-primary": extendedSidebar === "settings",
                    }
                  )}
                />
                <span
                  className={clsx(
                    "text-[14px] text-content font-medium transition-common relative",
                    {
                      hidden: collapsed,
                      "!text-primary": extendedSidebar === "settings",
                    }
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
                className={clsx(
                  "min-h-[40px] rounded-[6px] flex items-center px-[14px] gap-3 transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844] hover:bg-opacity-80 overflow-hidden cursor-pointer"
                )}
                onClick={() => switchIntAccMode("INTERNAL")}
              >
                <UserSwitchOutlined
                  style={{
                    height: 22,
                    width: 22,
                  }}
                  className={clsx(
                    "h-[22px] w-[22px] stroke-content transition-common"
                  )}
                />
                <div
                  className={clsx(
                    "text-[14px] text-content font-medium transition-all duration-20 relative",
                    {
                      hidden: collapsed,
                    }
                  )}
                >
                  <span>{t("Switch Account")}</span>
                </div>
              </div>
            </Show>

            <Link href={"/sign-out"}>
              <div
                className={clsx(
                  "min-h-[48px] mt-[8px] rounded-[6px] flex items-center px-[12px] gap-3 transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844] hover:bg-opacity-80"
                )}
              >
                <SignoutIcon
                  className={clsx(
                    "h-[22px] w-[22px] stroke-[1.5] stroke-content transition-common"
                  )}
                />
                <Link
                  href="/settings"
                  className={clsx(
                    "text-14 leading-20 text-[#515D6A] dark:text-[#8A8D95] transition-common relative",
                    {
                      hidden: collapsed,
                    }
                  )}
                >
                  <div className="font-semibold">
                    {customer?.FNAME + " " + customer?.LNAME}
                  </div>
                  <div className="font-medium">{customer?.EMAIL}</div>
                </Link>
              </div>
            </Link>
          </div>
        </div>
      </div>
      <SidebarExtended collapsed={collapsed} />
    </div>
  );
};

export default Sidebar;

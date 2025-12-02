"use client";
import { SignoutIcon } from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import { useSidebarLinks } from "@/hooks/admin-sidebar";
import {
  AppstoreOutlined,
  CloudUploadOutlined,
  HistoryOutlined,
  SwitcherOutlined,
  UserSwitchOutlined,
} from "@ant-design/icons";
import {
  ChevronUpIcon,
  CloudArrowUpIcon,
  DocumentArrowUpIcon,
} from "@heroicons/react/24/outline";
import { Divider } from "antd";
import { cn } from "@/utils/cn";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { useRouter, usePathname } from "@/i18n/routing";
import React, { useCallback, useRef, useState } from "react";
import SidebarExtended from "./SidebarExtended";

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
    const t = useTranslations("global");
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
          // @ts-ignore
          style={{
            height: 22,
            width: 22,
            color: active ? "#E1FF00" : "#FFFFFFD9",
          }}
          className="transition-all duration-200"
        />

        <div
          className={cn(
            "relative text-[14px] font-medium text-[#FFFFFFD9] transition-all duration-20",
            {
              hidden: collapsed,
              "!text-[#E1FF00]": active,
            },
          )}
        >
          <span>{t(label)}</span>
        </div>
      </div>
    );
    return (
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

    if (!items?.length) {
      return <></>;
    }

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
            className={cn(
              "admin-arrow-icon flex w-full items-center gap-3 px-[12px]",
              {
                "justify-center": collapsed,
              },
            )}
          >
            <Icon
              // @ts-ignore
              style={{
                height: 22,
                width: 22,
                color: "#FFFFFFD9",
              }}
              className="transition-common h-[22px] w-[22px] stroke-[1.5]"
            />
            {!collapsed && (
              <span className="transition-common relative text-[14px] font-medium whitespace-nowrap text-[#FFFFFFD9]">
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
                        // @ts-ignore
                        style={{
                          height: 20,
                          width: 20,
                          color: active ? "#E1FF00" : "#FFFFFFD9",
                        }}
                        className="h-[20px] w-[20px] transition-all duration-200"
                      />
                    )}
                    <span
                      className={cn(
                        "transition-common relative text-[14px] font-medium whitespace-nowrap text-[#FFFFFFD9]",
                        {
                          "!text-[#E1FF00]": active,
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
  const darkMode = true;
  const t = useTranslations("global");
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(true);
  const [activePanel, setActivePanel] = useState<string>("Linkbuilding");
  const collapseTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { setExtendedSidebar, internalUser } = useShared();

  const isActive = useCallback(
    (path: string) => pathname.startsWith(path),
    [pathname],
  );
  const { sidebarLinks, catalogItems, submissionItems, legacyItems } =
    useSidebarLinks(isActive, internalUser.PERMISSIONS);

  const handleMouseEnter = useCallback(() => {
    if (collapseTimeoutRef.current) clearTimeout(collapseTimeoutRef.current);
    setCollapsed(false);
  }, []);

  const handleMouseLeave = useCallback(() => {
    collapseTimeoutRef.current = setTimeout(() => setCollapsed(true), 20);
  }, []);

  const handleLinkClick = useCallback(() => {
    setCollapsed(true);
    setExtendedSidebar(false);
  }, [setExtendedSidebar]);

  return (
    <div className="dark">
      <div
        className={cn(
          collapsed ? "w-[74px]" : "w-[256px] shadow-lg",
          "border-outline-1 scrollbar-hidden fixed z-50 flex h-screen flex-col overflow-y-auto border-r bg-[#0C111D] transition-all duration-200",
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
              icon={AppstoreOutlined}
              label="Catalog"
              items={catalogItems}
              collapsed={collapsed}
              darkMode={darkMode}
              isActive={isActive}
              t={t}
              activePanel={activePanel}
              setActivePanel={setActivePanel}
            />
            <SidebarCollapsePanel
              icon={CloudUploadOutlined}
              label="Submissions"
              items={submissionItems}
              collapsed={collapsed}
              darkMode={darkMode}
              isActive={isActive}
              t={t}
              activePanel={activePanel}
              setActivePanel={setActivePanel}
            />

            <SidebarCollapsePanel
              icon={HistoryOutlined}
              label="Legacy Pages"
              items={legacyItems}
              collapsed={collapsed}
              darkMode={darkMode}
              isActive={isActive}
              t={t}
              activePanel={activePanel}
              setActivePanel={setActivePanel}
            />
          </div>
          <div className="xxl:py-[24px] grid gap-[4px] overflow-hidden px-[16px] py-[8px]">
            <Link href={"/admin/switch-account"}>
              <div
                className={cn(
                  "hover:bg-opacity-80 flex min-h-[40px] items-center gap-3 overflow-hidden rounded-[6px] px-[12px] transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844]",
                  {
                    "bg-white": isActive("/admin/switch-account") && !darkMode,
                    "bg-[#1E2844]":
                      isActive("/admin/switch-account") && darkMode,
                  },
                )}
              >
                <UserSwitchOutlined
                  // @ts-ignore
                  style={{
                    height: 22,
                    width: 22,
                    color: isActive("/admin/switch-account")
                      ? "#E1FF00"
                      : "#FFFFFFD9",
                  }}
                  className="transition-all duration-200"
                />

                <div
                  className={cn(
                    "relative text-[14px] font-medium text-[#FFFFFFD9] transition-all duration-20",
                    {
                      hidden: collapsed,
                      "!text-[#E1FF00]": isActive("/admin/switch-account"),
                    },
                  )}
                >
                  <span>{t("Switch Account")}</span>
                </div>
              </div>
            </Link>
            <Link href={"/sign-out"}>
              <div
                className={cn(
                  "hover:bg-opacity-80 mt-[8px] flex min-h-[48px] items-center gap-3 rounded-[6px] px-[10px] transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844]",
                )}
              >
                <SignoutIcon
                  className={cn(
                    "transition-common h-[20px] w-[20px] stroke-[#FFFFFFD9] stroke-[1.5]",
                  )}
                />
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
                    {internalUser.FNAME} {internalUser.LNAME}
                  </div>
                  <div className="font-medium">{internalUser.EMAIL}</div>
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

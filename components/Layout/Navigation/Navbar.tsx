import {
  ArrowLeftCircleIcon,
  CartIcon2,
  MoonIcon,
  QuestionmarkChatIcon,
  SunIcon,
  TrashIcon,
} from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import { ICartItem } from "@/types/cart";
import {
  addCurrency,
  containsAny,
  formatNumber,
  getCartProductName,
} from "@/utils/functions";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { Popover } from "antd";
import clsx from "clsx";
import useTranslation from "next-translate/useTranslation";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import styled from "styled-components";
import Button from "../../Customized/Button";
import ActivitiesPopover from "../../Orders/ActivitiesPopover";

interface NavButtonProps extends React.HTMLAttributes<HTMLAnchorElement> {
  active?: boolean;
}

export const NavButton = styled(Link)<NavButtonProps>`
  position: relative;
  overflow: hidden;
  background: #141b31;
  ${(props) =>
    props.active &&
    `
  background:#E1FF00;
  font-weight: 700;
  
  `}
`;

export const LogoutBtn = styled.button`
  & svg path {
    stroke: #fff !important;
    fill: #fff !important;
  }
  &:hover svg path {
    stroke: #475467 !important;
    fill: #475467 !important;
  }
`;

export const SettingsBtn = styled.button`
  & svg path {
    stroke: #fff !important;
  }
  &:hover svg path,
  &.active svg path {
    stroke: #475467 !important;
  }
`;

const NavbarWrapper = styled.div`
  transition: all 0.5s ease-in-out;

  &.glassmorphism {
    background: rgba(245, 248, 250, 0.94);
    backdrop-filter: blur(4px);
  }
`;

export default function Navbar({ glassmorphism = false }) {
  const pathname = usePathname();
  const router = useRouter();
  const { customer, darkMode, activities, setDarkMode } = useShared();
  const { t, lang } = useTranslation("global");
  const { cart, updateCart, setCartOpen } = useShared();

  const [pageName, setPageName] = useState("");
  const [showBack, setShowBack] = useState(false);

  const handleBack = () => {
    let backPath = "";

    if (!!router.query?.backUrl) {
      backPath = router.query?.backUrl as string;
    } else {
      let pathname = router.pathname?.split("/");
      pathname.pop();
      if (
        containsAny(router.pathname, ["orders/press-release", "orders/disavow"])
      ) {
        pathname.pop();
      }
      backPath = pathname.join("/");
    }

    router.push(backPath);
  };

  const handleRemoveItem = (item: ICartItem) => () => {
    updateCart("REMOVE", [{ ID: item.ID }]);
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    localStorage.setItem("darkMode", !darkMode + "");
  };

  const cartPopoverContent = (
    <div className="min-w-[360px] py-[16px]">
      {cart?.ITEMS?.length ? (
        <>
          <div className="px-[16px] mb-[16px] flex items-center justify-between">
            <span className="text-content text-16 font-semibold">
              {t("Cart")}
            </span>
            <span className="text-content text-[11px]">
              {cart?.ITEMS_COUNT ? cart?.ITEMS_COUNT : 0} {t("Products")}
            </span>
          </div>

          <div className="px-[16px] mt-[24px] grid gap-[14px]">
            {cart.ITEMS.sort(
              // @ts-ignore
              (a, b) => new Date(b.CREATED_AT) - new Date(a.CREATED_AT)
            ).map((item) => (
              <div key={item.ID}>
                <div className="text-dark1">
                  <div
                    className={clsx("text-14 leading-22 flex justify-between", {
                      "pb-[10px]":
                        item.DISCOUNT_VALUE < 1 && item.EXTRAS_PRICE === 0,
                    })}
                  >
                    <span>{getCartProductName(item)}</span>
                    <div className="flex gap-3">
                      <span className="font-semibold">
                        {formatNumber(item.PRICE, lang, true)} €
                      </span>
                      <button onClick={handleRemoveItem(item)}>
                        <TrashIcon className="h-[18px] min-w-[18px] w-[18px] stroke-content" />
                      </button>
                    </div>
                  </div>
                </div>
                <div className="w-full border-t border-[#E9EBEF] dark:border-[#1d222e]"></div>
              </div>
            ))}
          </div>

          <div className="my-[16px] px-[16px] text-14 leading-22 flex justify-between">
            <span>{t("Total (net):")}</span>
            <span className="text-20 font-semibold">
              {formatNumber(cart.TOTAL, lang, true)} €
            </span>
          </div>
          <div className="px-[16px] ">
            <Link href="/cart">
              <Button
                size="large"
                $color="#369F17"
                block
                type="primary"
                className="mt-[20px] font-semibold"
              >
                {t("Go to Cart")}
              </Button>
            </Link>
          </div>
        </>
      ) : (
        <div className="h-[100px] px-[16px] flex items-center justify-center">
          <span className="text-14 text-content">
            {t("No products in your cart")}
          </span>
        </div>
      )}
    </div>
  );

  useEffect(() => {
    if (router.isReady) {
      if (router.pathname.startsWith("/linkfinder-ai/[searchId]")) {
        return setShowBack(true);
      } else if (router.pathname.startsWith("/linkfinder-ai")) {
        setShowBack(false);
        return setPageName("Linkfinder Ai");
      } else if (router.pathname.startsWith("/premium-content")) {
        setShowBack(false);
        return setPageName("Premium Content");
      } else if (
        router.pathname.startsWith("/backlinks") &&
        !router.pathname.startsWith("/backlinks/[")
      ) {
        setShowBack(false);
        return setPageName("Contentlinks");
      } else if (router.pathname.startsWith("/support")) {
        setShowBack(false);
        return setPageName("FAQs");
      } else if (router.pathname.startsWith("/advertorial")) {
        setShowBack(false);
        return setPageName("Digital PR");
      } else if (router.pathname.startsWith("/press-release")) {
        setShowBack(false);
        return setPageName("Press Release");
      }

      let newPageName = pathname?.slice(1).split("/")?.reverse()?.[0];

      if (!router.pathname.includes("[")) {
        newPageName =
          newPageName.charAt(0)?.toUpperCase() + newPageName.slice(1);
        setShowBack(false);
      } else {
        setShowBack(true);
      }

      setPageName(newPageName);
    }
  }, [router.isReady, pathname]);

  return (
    <NavbarWrapper
      className={clsx(
        "absolute top-0 left-0 right-0 w-full h-[74px] px-[40px] text-content border-b border-outline-1 flex items-center justify-center bg-[#f0f4f8] dark:bg-[#0c111ded] z-20",
        {
          glassmorphism: glassmorphism && !darkMode,
        }
      )}
    >
      <div className="max-w-[1380px] w-full flex items-center justify-between">
        <div className="flex items-center gap-[45px]">
          {showBack ? (
            darkMode ? (
              <Button
                className="group w-[110px] h-[48px] rounded-[8px] bg-[#151A2A] text-[#CECFD2] text-16 font-semibold border-0"
                $iconRight={false}
                onClick={handleBack}
                icon={
                  <ArrowLeftIcon className="h-[12px] w-[12px] stroke-[4px] stroke-[#CECFD2] group-hover:stroke-[#3c89e8]" />
                }
              >
                {t("back")}
              </Button>
            ) : (
              <Button
                type="text"
                onClick={handleBack}
                className="h-[42px] flex items-center gap-[14px] px-[14px] bg-secondary !border-outline-2 hover:bg-[#fff!important]"
              >
                <ArrowLeftCircleIcon className="h-[24px] w-[24px] stroke-[#475467] stroke-[4px]" />
                <span className="text-14 font-semibold text-[#475467]">
                  {t("back")}
                </span>
              </Button>
            )
          ) : (
            <div className="text-20 font-semibold">{t(pageName)}</div>
          )}
        </div>

        <div className="flex items-center gap-[20px]">
          {/*Currently dark mode is enabled for this route only*/}
          {pathname.startsWith("/linkfinder-ai") && (
            <Button
              onClick={toggleDarkMode}
              className="!shadow-none h-[40px] w-[40px] flex justify-between border-0 hover:bg-white dark:hover:bg-[#1E2844]"
            >
              {darkMode ? (
                <SunIcon className="h-[22px] min-w-[22px] w-[22px] stroke-content" />
              ) : (
                <MoonIcon className="h-[22px] min-w-[22px] w-[22px] stroke-content" />
              )}
            </Button>
          )}

          <Link href="/balance" className="text-right flex flex-col">
            <span className="transition-common text-[#515D6A] dark:text-content text-[11px]">
              {t("Balance")}
            </span>
            <span className="text-14 font-bold">
              {addCurrency(
                formatNumber(customer?.BALANCE ?? 0, lang, true),
                lang
              )}
            </span>
          </Link>

          {/* <div className="transition-common h-[33px] w-[1px] bg-outline-1"></div> */}
          <ActivitiesPopover />

          {lang === "de" && (
            <Link href="/learninghub">
              <Button className="!shadow-none h-[40px] w-[40px] flex justify-between border !border-outline-2  hover:!border-white hover:bg-white dark:hover:bg-[#1E2844]">
                <QuestionmarkChatIcon className="h-[22px] min-w-[22px] w-[22px] stroke-content stroke-[1.5px]" />
              </Button>
            </Link>
          )}

          <Popover
            placement="bottomRight"
            className="relative"
            content={cartPopoverContent}
          >
            <Link href="/cart">
              <Button className="!shadow-none h-[40px] w-[40px] flex justify-between border !border-outline-2  hover:!border-white hover:bg-white dark:hover:bg-[#1E2844]">
                <CartIcon2 className="h-[22px] min-w-[22px] w-[22px] stroke-content" />
              </Button>
            </Link>
            {cart.ITEMS?.length ? (
              <span
                className={clsx(
                  "h-[16px] text-10 bg-[#369F17] text-white absolute -top-[6px] -right-[6px] flex items-center justify-center font-extrabold rounded-full",
                  {
                    "w-[16px]": cart.ITEMS?.length <= 9,
                    "px-[4px] min-w-[16px]": cart.ITEMS?.length > 9,
                  }
                )}
              >
                {cart.ITEMS?.length}
              </span>
            ) : (
              <></>
            )}
          </Popover>

          {/* <Link href="/sign-out">
            <Button className="h-[40px] w-[40px] flex justify-between !border-outline-2 hover:bg-white dark:border-0">
              <SignoutIcon className="h-[22px] min-w-[22px] w-[22px] stroke-content" />
            </Button>
          </Link> */}
        </div>
      </div>
    </NavbarWrapper>
  );
}

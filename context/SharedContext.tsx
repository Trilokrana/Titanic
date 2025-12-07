import { ICart, ICartUpdateItem } from "@/types/cart";
import { ICustomer, IUserSession } from "@/types/customer";
import { IInternalUser } from "@/types/internal-accounts";
import { IActivityLog } from "@/types/order";
import { createContext, useContext } from "react";

export type SharedContextType = {
  // manage global supabase user details state
  user: IUserSession | null;
  setUser: (user: IUserSession) => void;

  // manage global customer details state
  customer: ICustomer;
  setCustomer: (user: ICustomer) => void;

  // manage global int acc details state
  internalUser: IInternalUser;
  setInternalUser: (user: IInternalUser) => void;

  // force refresh a customer
  refreshCustomer: () => void;

  // manage global darkmode state
  // darkMode: boolean;
  // setDarkMode: (on: boolean) => void;

  // manage global customer's order activities state
  activities: IActivityLog[];
  setActivities: (data: IActivityLog[]) => void;

  // manage global customer's cart related states
  cart: ICart;
  cartOpen: boolean;
  setCart: (cart: ICart) => void;
  setCartOpen: (cart: boolean) => void;
  refreshCart: () => void;

  // Update cart
  updateCart: (
    action: "ADD" | "REMOVE" | "UPDATE",
    items: ICartUpdateItem[],
    qty?: number
  ) => void;

  //   Update "Redeem balance" option in user's cart
  updateUseBalance: (use: boolean) => void;

  // switch internal account mode
  switchIntAccMode: (mode: "CLIENT" | "INTERNAL", callback?: () => any) => void;

  // Manage modals
  appFeedbackModelOpen: boolean;
  setAppFeedbackModelOpen: (open: boolean) => void;

  featureRequestModelOpen: boolean;
  setFeatureRequestModelOpen: (open: boolean) => void;

  domainRequestModelOpen: boolean;
  setDomainRequestModelOpen: (open: boolean) => void;

  becomePublisherModelOpen: boolean;
  setBecomePublisherModelOpen: (open: boolean) => void;

  extendedSidebar: any;
  setExtendedSidebar: (val: any) => void;
};

export const SharedContext = createContext<SharedContextType>({
  // darkMode: false,
  // setDarkMode: (on) => console.warn("no user provider"),
  user: {} as IUserSession,
  setUser: (user) => console.warn("no customer provider"),
  customer: {} as ICustomer,
  setCustomer: (user) => console.warn("no customer provider"),
  internalUser: {} as IInternalUser,
  setInternalUser: (user) => console.warn("no customer provider"),
  refreshCustomer: () => console.warn("no customer provider"),
  activities: [],
  setActivities: (data) => {},
  cart: {} as ICart,
  cartOpen: false,
  refreshCart: () => console.warn("No refresh fun provided"),
  setCart: (cart) => console.warn("no cart provider"),
  setCartOpen: (cartOpen) => console.warn("no cart provider"),
  updateCart: () => console.warn("no cart provider"),
  updateUseBalance: () => console.warn("no cart provider"),
  switchIntAccMode: () => console.warn("no cart provider"),

  appFeedbackModelOpen: false,
  setAppFeedbackModelOpen: () => console.log("App feedback model"),
  featureRequestModelOpen: false,
  setFeatureRequestModelOpen: () => console.log("Feature request model"),
  domainRequestModelOpen: false,
  setDomainRequestModelOpen: () => console.log("Domain request model"),
  becomePublisherModelOpen: false,
  setBecomePublisherModelOpen: () => console.log("Become publisher model"),

  extendedSidebar: null,
  setExtendedSidebar: () => console.warn("no cart provider"),
});

export const useShared = () => useContext(SharedContext);

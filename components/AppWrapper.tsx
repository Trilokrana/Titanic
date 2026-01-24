"use client";

import LoadingScreen from "@/components/Customized/LoadingScreen";
import AutoLayout from "@/components/Layout/MainLayouts/AutoLayout";
import { SharedContext } from "@/context/SharedContext";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { nonWorkDomainsRegex } from "@/data/non-work-mails";
import { getFirstAccessiblePage } from "@/hooks/admin-sidebar";
import { usePathname, useRouter } from "@/i18n/routing";
import { ICart, ICartUpdateItem } from "@/types/cart";
import { ICustomer, IUserSession } from "@/types/customer";
import { IInternalUser } from "@/types/internal-accounts";
import { IActivityLog } from "@/types/order";
import Axios from "@/utils/axios";
import {
  containsAny,
  extractData,
  extractHash,
  hasRolePermission,
  isTimestampExpired,
} from "@/utils/functions";
import { routes } from "@/utils/routes";
import supabase from "@/utils/supabase";
import { User } from "@supabase/supabase-js";
import { Analytics } from "@vercel/analytics/next";
import { App, ConfigProvider, theme } from "antd";
import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import NextTopLoader from "nextjs-toploader";
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "./theme-provider";

function AppWrapper({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lang = useLocale();
  const searchParams = useSearchParams();
  const { message } = App.useApp();
  const {} = useTheme();

  // Normalize pathname by removing locale prefix
  const normalizedPathname = useMemo(() => {
    if (!pathname) return "";
    return pathname.startsWith(`/${lang}`)
      ? pathname.slice(lang.length + 1)
      : pathname;
  }, [pathname, lang]);

  const [user, setUser] = useState<IUserSession | null>(null);
  const [customer, setCustomer] = useState<ICustomer>({} as ICustomer);
  const [internalUser, setInternalUser] = useState<IInternalUser>(
    {} as IInternalUser
  );
  const [cart, setCart] = useState<ICart>({} as ICart);
  const [activities, setActivities] = useState<IActivityLog[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [extendedSidebar, setExtendedSidebar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [appFeedbackModelOpen, setAppFeedbackModelOpen] = useState(false);
  const [featureRequestModelOpen, setFeatureRequestModelOpen] = useState(false);
  const [domainRequestModelOpen, setDomainRequestModelOpen] = useState(false);
  const [becomePublisherModelOpen, setBecomePublisherModelOpen] =
    useState(false);

  const fetchUser = async () => {
    try {
      const session = await supabase.auth.getSession();
      // if (!session.data.session?.user) {
      //   setLoading(false);
      //   return;
      // }

      // --- Auth session and MFA level ---
      const aalLevel = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

      let _customer: ICustomer = {} as ICustomer;
      let _internalUser: IInternalUser = {} as IInternalUser;

      // --- Parallel fetch for both roles ---
      if (session?.data?.session?.user) {
        [_customer, _internalUser] = await Promise.all([
          fetchCustomer(session.data.session.user),
          fetchIntAccount(session.data.session.user),
        ]);
      }

      // --- Extract key flags from fetched data ---
      let {
        isDeactivated,
        isInternalAccount,
        isInternalAccountClientMode,
        passwordAdded,
        personalInformationAdded,
        industryAdded,
        customerIsPublisher,
        budgetAdded,
        experienceAdded,
        interestsAdded,
        sourceAdded,
        customerRegistered,
      } = extractData(_customer, _internalUser, session.data?.session?.user);

      // Check if user is a team member (defined early for use in multiple places)
      const isTeamMember =
        session.data?.session?.user?.user_metadata?.isTeamMember === true &&
        session.data?.session?.user?.user_metadata?.teamId !== null;

      if (isInternalAccountClientMode) {
        isInternalAccount = false;
      }

      // --- Handle Google work mail enforcement ---
      if (
        !passwordAdded &&
        pathname !== "/sign-out" &&
        session?.data?.session?.user?.identities?.some(
          (i) => i.provider === "google"
        ) &&
        !isInternalAccount
      ) {
        const email = session.data.session.user.email;
        if (nonWorkDomainsRegex.test(email as string)) {
          await supabase.auth.signOut();
          return router.replace(
            "/register?errorType=non_work_email#error_description=Please+use+a+work+email!"
          );
        }
        // Check if team member, redirect to team member password page
        if (isTeamMember) {
          if (normalizedPathname !== "/choose-member-password") {
            return router.push("/choose-member-password");
          }
        } else {
          if (normalizedPathname !== "/choose-password") {
            return router.push("/choose-password");
          }
        }
      }

      // --- Setup redirect tracking ---
      let redirectUrl: string | null = null;
      const queryString = searchParams.toString();
      const redirectFrom =
        "?redirect=" +
        encodeURIComponent(pathname) +
        (queryString ? "&" + queryString : "");

      // In the old app, this used router.asPath to detect the #access_token hash.
      // usePathname() does NOT include the hash, so we must read it from window.location.hash.
      const hasAccessTokenHash =
        typeof window !== "undefined" &&
        window.location.hash.includes("access_token");

      // --- No session and protected route access ---
      const needsAuth =
        !session.data.session?.access_token &&
        [
          ...routes.protected,
          ...routes.verify,
          ...routes.recovery,
          ...routes.mfa_auth,
          ...routes.dashboard,
          ...routes.admin,
        ].some((route) => {
          // Handle dynamic routes
          if (route.includes("[")) {
            const routePattern = route.replace(/\[.*?\]/g, "[^/]+");
            const regex = new RegExp(`^${routePattern.replace(/\//g, "\\/")}$`);
            return regex.test(normalizedPathname);
          }
          return (
            normalizedPathname === route ||
            normalizedPathname.startsWith(route + "/")
          );
        });

      if (needsAuth) {
        redirectUrl = "/sign-in" + redirectFrom;
        if (
          containsAny(pathname, [
            "/reset-password",
            "/choose-password",
            "/choose-member-password",
          ]) &&
          hasAccessTokenHash
        ) {
          redirectUrl = null;
        }
      }

      // --- MFA enforcement for admin routes ---
      else if (
        session.data.session?.access_token &&
        aalLevel.data?.currentLevel !== "aal2" &&
        routes.admin.some((route) => {
          if (route.includes("[")) {
            const routePattern = route.replace(/\[.*?\]/g, "[^/]+");
            const regex = new RegExp(`^${routePattern.replace(/\//g, "\\/")}$`);
            return regex.test(normalizedPathname);
          }
          return (
            normalizedPathname === route ||
            normalizedPathname.startsWith(route + "/")
          );
        }) &&
        !containsAny(normalizedPathname, ["/two-factor-auth"])
      ) {
        try {
          if (
            session.data.session.user.user_metadata.internal_account === false
          ) {
            return;
          }
          const { data } = await Axios.get("/api/mfa/check");
          const trustedCheck = data?.trusted;

          if (!trustedCheck) {
            redirectUrl = "/two-factor-auth" + redirectFrom;
          } else {
            console.log("✅ Trusted MFA device — skipping TOTP for 7 days");
          }
        } catch (err) {
          console.error("Error checking trusted MFA:", err);
          redirectUrl = "/two-factor-auth" + redirectFrom;
        }
      }

      // --- Post MFA redirect ---
      else if (
        session.data.session?.access_token &&
        aalLevel.data?.currentLevel == "aal2" &&
        routes.mfa_auth.includes(pathname)
      ) {
        redirectUrl = "/admin/customers";
      }

      // --- Main flow when user is logged in ---
      else if (session.data.session) {
        // clear token fragments
        if (
          pathname.includes("#access_token") &&
          containsAny(normalizedPathname, [
            "/reset-password",
            "/choose-password",
            "/choose-member-password",
          ])
        ) {
          router.replace(pathname.split("#")[0]);
        }

        // account deactivated
        if (isDeactivated) {
          setLoading(false);
          return router.push("/account-deactivated");
        }

        // onboarding steps
        // Optimized flow for team members - handle everything in one place
        if (isTeamMember) {
          // Check if team member has completed onboarding (password set and customer exists)
          const teamMemberCompleted =
            passwordAdded &&
            _customer?.STATUS &&
            _customer.STATUS !== "SIGNED_UP";

          if (!teamMemberCompleted) {
            // Team member hasn't completed onboarding
            if (
              normalizedPathname === "/choose-member-password" ||
              normalizedPathname === "/accept-invite"
            ) {
              // Allow them to stay on onboarding pages
              redirectUrl = null;
            } else if (!passwordAdded) {
              // Password not set, redirect to choose-member-password
              redirectUrl = "/choose-member-password";
            } else {
              // Password is set but not completed, redirect to accept-invite
              redirectUrl = "/accept-invite";
            }
          } else {
            // Team member has completed onboarding
            if (
              normalizedPathname === "/choose-member-password" ||
              normalizedPathname === "/accept-invite"
            ) {
              // If on onboarding pages but completed, redirect to dashboard
              redirectUrl = "/dashboard";
            } else if (normalizedPathname === "/sign-out") {
              // Allow sign out
              redirectUrl = null;
            } else if (
              normalizedPathname.startsWith("/admin") ||
              normalizedPathname.startsWith("/account-activation")
            ) {
              // Block admin or activation paths
              redirectUrl = "/dashboard";
            } else if (
              !hasRolePermission(_customer, "ADMIN") &&
              routes.dashboard.includes(normalizedPathname)
            ) {
              // Check restricted pages for non-admin team members
              const restrictedPages = [
                "/balance",
                "/notifications",
                "/cart",
                "/settings",
                "/team",
                "/backlinks",
                "/link-packages",
                "/forumlinks",
                "/managed-linkbuilding",
                "/advertorial",
                "/press-release",
                "/premium-content",
                "/disavow",
              ];

              if (
                restrictedPages.some(
                  (page) =>
                    normalizedPathname === page ||
                    normalizedPathname.startsWith(page + "/")
                )
              ) {
                redirectUrl = "/dashboard";
              } else {
                // Allow access to other pages
                redirectUrl = null;
              }
            } else if (
              routes.auth.includes(normalizedPathname) &&
              passwordAdded &&
              _customer?.STATUS &&
              _customer.STATUS !== "SIGNED_UP"
            ) {
              redirectUrl = "/dashboard";
            } else {
              // Admin team members can access all pages
              redirectUrl = null;
            }
          }
        } else if (
          !isInternalAccount &&
          (!passwordAdded ||
            !personalInformationAdded ||
            (!industryAdded && !customerRegistered) ||
            (!budgetAdded && !customerRegistered && !customerIsPublisher) ||
            (!interestsAdded && !customerRegistered && !customerIsPublisher) ||
            (!sourceAdded && !customerRegistered && !customerIsPublisher) ||
            routes.recovery.includes(pathname))
        ) {
          if (!passwordAdded) redirectUrl = "/choose-password";
          else if (!personalInformationAdded)
            redirectUrl = "/personal-information";
          else if (!industryAdded && !customerRegistered)
            redirectUrl = "/choose-industry";
          else if (!budgetAdded && !customerRegistered && !customerIsPublisher)
            redirectUrl = "/choose-budget";
          else if (
            !experienceAdded &&
            !customerRegistered &&
            !customerIsPublisher
          )
            redirectUrl = "/seo-experience";
          else if (
            !interestsAdded &&
            !customerRegistered &&
            !customerIsPublisher
          )
            redirectUrl = "/products-interest";
          else if (!sourceAdded && !customerRegistered && !customerIsPublisher)
            redirectUrl = "/referral-source";
          else if (routes.recovery.includes(pathname)) redirectUrl = null;
        } else {
          // signed up but not activated
          if (!isInternalAccount && _customer?.STATUS === "SIGNED_UP") {
            redirectUrl = "/account-activation";
          }

          // mobile device restriction
          else if (
            _customer?.STATUS !== "SIGNED_UP" &&
            typeof window !== "undefined" &&
            window?.innerWidth < 500
          ) {
            redirectUrl = "/desktop-only";
          }

          // desktop recovery
          else if (
            _customer?.STATUS !== "SIGNED_UP" &&
            typeof window !== "undefined" &&
            window?.innerWidth >= 500 &&
            normalizedPathname.startsWith("/desktop-only")
          ) {
            redirectUrl = "/dashboard";
          }

          // redirect internal user from auth pages
          // Skip this check for team members on their specific pages
          else if (
            routes.auth.includes(normalizedPathname) ||
            (passwordAdded &&
              personalInformationAdded &&
              routes.verify.includes(normalizedPathname) &&
              !isTeamMember) // Don't redirect team members from their verify pages
          ) {
            if (isInternalAccount) {
              const page = getFirstAccessiblePage(
                _internalUser.PERMISSIONS as any[]
              );
              redirectUrl = page;
            } else {
              redirectUrl = "/dashboard";
            }
          }

          // protected routes for internal users
          else if (isInternalAccount && routes.protected.includes(pathname)) {
            const page = getFirstAccessiblePage(
              _internalUser.PERMISSIONS as any[]
            );
            redirectUrl = page;
          }

          // onboarding or verify routes for internal users
          else if (isInternalAccount && routes.verify.includes(pathname)) {
            const page = getFirstAccessiblePage(
              _internalUser.PERMISSIONS as any[]
            );
            redirectUrl = page;
          }

          // client blocked from admin or activation paths
          else if (
            !isInternalAccount &&
            (normalizedPathname.startsWith("/admin") ||
              normalizedPathname.startsWith("/account-activation"))
          ) {
            redirectUrl = "/dashboard";
          }
        }
      }

      // Note: Restricted pages check for team members is now handled in the team member flow above

      // // --- Load cart if applicable ---
      // if (["REGISTERED", "CUSTOMER"].includes(_customer?.STATUS)) {
      //   fetchCart();
      //   // console.log("fetchCart called");
      // }

      if (normalizedPathname === "/sign-out") {
        // no redirect
        redirectUrl = null;
      }

      // --- Apply redirect or finish loading ---
      if (normalizedPathname !== redirectUrl && redirectUrl) {
        router.push(redirectUrl);
      } else {
        setTimeout(() => setLoading(false), 500);
      }

      // --- Final deactivation guard ---
      if (session?.data?.session?.user) {
        if (_customer?.STATUS === "DEACTIVATED") {
          await supabase.auth.signOut();
          router.push("/sign-in");
        } else {
          // update shared state
          setCustomer(_customer);
          setInternalUser({
            ..._internalUser,
            AAL: aalLevel.data?.currentLevel,
            MFA_ENROLLED:
              aalLevel.data?.currentLevel == "aal2" ||
              aalLevel.data?.nextLevel == "aal2",
          });
          setUser({
            ...(session.data.session.user ?? {}),
            isDeactivated,
            isInternalAccount,
            passwordAdded,
            personalInformationAdded,
            industryAdded,
            budgetAdded,
            customerRegistered,
          } as IUserSession);
        }
      }
    } catch (error) {
      console.error("Error in fetchUser:", error);
      // Ensure UI is usable even if auth checks fail
      setTimeout(() => setLoading(false), 500);
    }
  };

  const refreshCustomer = () => {
    Axios.post("/api/customers/get").then((res) => {
      if (res.data?.ID) {
        setCustomer(res?.data);
      }
    });
  };

  const fetchCustomer = async (_user: User) => {
    try {
      // For team members who haven't set password yet, the API might fail
      // This is expected, so we return null gracefully
      let res = await Axios.get("/api/auth/get");

      if (res.data?.success && res.data?.data?.ID) {
        return res.data.data;
      }
    } catch (error: any) {
      // If it's a 401 and user is a team member, this might be expected
      // Don't throw, just return null
      if (error.response?.status === 401) {
        const isTeamMember =
          _user?.user_metadata?.isTeamMember === true &&
          _user?.user_metadata?.teamId;
        if (isTeamMember) {
          // Team member without password - this is expected
          return null;
        }
      }
      return null;
    }
  };

  const fetchIntAccount = async (_user: User) => {
    if (!_user?.user_metadata?.internal_account) return null;
    try {
      let res = await Axios.post("/api/admin/internal-user/get");

      if (res.data?.ID) {
        return res?.data;
      }
    } catch (error) {
      return null;
    }
  };

  const refreshCart = async () => {
    // Only fetch cart for admins (team members with MANAGER/VIEWER roles don't need cart)
    if (!hasRolePermission(customer, "ADMIN")) {
      return;
    }

    let res = await Axios.get("/api/v2/cart/get");
    if (res.data?.data?.ID) {
      setCart(res.data.data);
    }
  };

  const updateUseBalance = (use: boolean) => {
    message.open({
      key: "cart-sync-loading",
      type: "loading",
      content: "Updating cart...",
      duration: 0,
    });

    Axios.post("/api/v2/cart/update-use-balance", {
      use_balance: use,
    }).then((response) => {
      if (response.data?.ID) {
        setCart(response.data);
        message.open({
          key: "cart-sync-loading",
          type: "success",
          content: "Cart updated!",
        });
      }
    });
  };

  const updateCart = (
    action: "ADD" | "REMOVE" | "UPDATE",
    items: ICartUpdateItem[]
  ) => {
    switch (action) {
      case "ADD":
        Axios.post("/api/v2/cart/add", {
          items,
        }).then((response) => {
          if (response.data?.ID) {
            setCart(response.data);
            message.open({
              key: "cart-sync-loading",
              type: "success",
              content: "Product added to cart!",
            });
          }
        });
        break;

      case "REMOVE":
        Axios.post("/api/v2/cart/remove", {
          items,
        }).then((response) => {
          if (response.data?.ID) {
            setCart(response.data);
            message.open({
              key: "cart-sync-loading",
              type: "info",
              content: "Product removed from cart!",
            });
          }
        });
        break;

      case "UPDATE":
        setCart((_cart) => {
          for (let i = 0; i < items.length; i++) {
            const item = items[i];
            let index = _cart.ITEMS?.findIndex((i) => i.ID === item.ID);
            if (index > -1) {
              _cart.ITEMS[index] = { ..._cart.ITEMS[index], ...item };
            }
          }
          return { ..._cart };
        });
        Axios.post("/api/v2/cart/update", {
          items,
        }).then((response) => {
          if (response.data?.ID) {
            setCart(response.data);
            message.open({
              key: "cart-sync-loading",
              type: "info",
              content: "Product updated!",
            });
          }
        });
        break;
    }

    message.open({
      key: "cart-sync-loading",
      type: "loading",
      content: "Updating cart...",
      duration: 0,
    });
  };

  const switchIntAccMode = async (
    mode: "INTERNAL" | "CLIENT",
    callback?: () => any
  ) => {
    if (mode === internalUser.ACTIVE_MODE || !!!internalUser.ID) return;
    setLoading(true);
    try {
      const { data } = await Axios.post("/api/super-admin/switch-user-mode", {
        MODE: mode,
      });
      message.success(`Switched to ${mode} mode`);

      const updatedUser = { ...internalUser, ACTIVE_MODE: mode };
      setInternalUser(updatedUser);

      const redirectUrl =
        mode === "INTERNAL"
          ? getFirstAccessiblePage(updatedUser.PERMISSIONS as any[])
          : "/dashboard";

      router.push(redirectUrl);
    } catch (err: any) {
      message.error(err?.response?.data?.message || "Failed to switch account");
    } finally {
      if (!!callback) {
        callback();
      }
    }
  };

  const checkParams = (callback: () => void) => {
    let runCallback = true;

    if (
      normalizedPathname.includes("#error=unauthorized_client") ||
      pathname.includes("#error=unauthorized_client")
    ) {
      let params = extractHash(pathname);

      message.error(params.error_description);

      if (params.error_description === "Email link is invalid or has expired") {
        runCallback = false;
        router.replace(pathname.split("#")[0]);
        router.push("/link-expired");
      } else {
        router.replace(pathname.split("#")[0]);
      }
    }

    if (
      (normalizedPathname?.includes("#access_token") ||
        pathname?.includes("#access_token")) &&
      pathname.includes("&expires_at")
    ) {
      let params = extractHash(pathname);
      if (isTimestampExpired(params?.expires_at)) {
        runCallback = false;
        router.replace(pathname.split("#")[0]);
        router.push("/link-expired");
        message.error("This link has expired");
      }
    }

    if (runCallback) {
      callback();
    }
  };

  useEffect(() => {
    if (pathname?.startsWith("/send-invite")) {
      setLoading(false);
    } else {
      if (pathname) {
        checkParams(fetchUser);
      }
    }
  }, [pathname, searchParams]);

  // useEffect(() => {
  //   if (loading) sessionStorage.clear(); // uncomment this later
  // }, [loading]);

  const { themeKey, setThemeKey, options } = useTheme();
  useEffect(() => {
    if (pathname?.startsWith("/linkfinder-ai") && themeKey !== "dark") {
      setThemeKey("dark");
    }
    if (!pathname?.startsWith("/linkfinder-ai") && themeKey === "dark") {
      setThemeKey("light");
    }
  }, [pathname]);

  useEffect(() => {
    supabase.auth.onAuthStateChange((e, s) => {
      // @ts-ignore
      setUser((prev) => {
        return {
          ...prev,
          ...(s?.user ?? {}),
        };
      });
    });

    supabase
      .channel("schema-db-changes")
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "customers",
        },
        async () => {
          let { error } = await supabase.auth.refreshSession();
          if (error) {
            await supabase.auth.signOut();
            router.push("/sign-in");
          }
        }
      )
      .subscribe();
    supabase
      .channel("schema-db-changes")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "customers",
        },
        async (p) => {
          if (p.new?.STATUS === "DEACTIVATED") {
            let { error } = await supabase.auth.refreshSession();
            if (!error) {
              await supabase.auth.signOut();
              router.push("/sign-in");
            }
          }
        }
      )
      .subscribe();
  }, []);

  const darkMode = themeKey === "dark";
  return (
    <ErrorBoundary>
      <NextTopLoader
        color="#4C4CC3"
        showSpinner={false}
        height={2}
        shadow="none"
      />
      <ConfigProvider
        theme={
          darkMode
            ? {
                algorithm: theme.darkAlgorithm,
                token: {
                  fontFamily:
                    "var(--font-euclid-circular), system-ui, sans-serif",
                },
                components: {
                  Button: {
                    boxShadow: "none",
                    defaultShadow: "none",
                  },
                },
              }
            : {
                token: {
                  colorPrimary: darkMode ? "rgb(225 255 0)" : "rgb(62 79 234)",
                  fontFamily:
                    "var(--font-euclid-circular), system-ui, sans-serif",
                  colorBorder: "#EAECF0",
                  boxShadow: "none",
                  borderRadius: 8,
                },
                components: {
                  Button: {
                    boxShadow: "none",
                    defaultShadow: "none",
                  },
                  Modal: {
                    contentBg: "#ffffff",
                  },
                },
              }
        }
      >
        <App>
          <SharedContext.Provider
            value={{
              user,
              setUser,
              customer,
              setCustomer,
              internalUser,
              setInternalUser,
              refreshCustomer,
              activities,
              setActivities,
              cart,
              cartOpen,
              refreshCart,
              setCartOpen,
              setCart,
              updateCart,
              updateUseBalance,
              switchIntAccMode,
              appFeedbackModelOpen,
              setAppFeedbackModelOpen,
              featureRequestModelOpen,
              setFeatureRequestModelOpen,
              domainRequestModelOpen,
              setDomainRequestModelOpen,
              becomePublisherModelOpen,
              setBecomePublisherModelOpen,
              extendedSidebar,
              setExtendedSidebar,
            }}
          >
            {loading ? <LoadingScreen /> : <AutoLayout>{children}</AutoLayout>}
          </SharedContext.Provider>
        </App>
      </ConfigProvider>
      <Analytics mode="production" />
    </ErrorBoundary>
  );
}

// Export with password protection if enabled
// Note: Install next-password-protect if you need password protection
let WrappedApp: any = AppWrapper;

// if (config.passwordProtect) {
//   try {
//     const { withPasswordProtect } = require("next-password-protect");
//     WrappedApp = withPasswordProtect(AppWrapper, {
//       loginComponent: LoginComponent,
//       loginApiUrl: "/api/dev/login",
//       checkApiUrl: "/api/dev/password-check",
//     });
//   } catch (e) {
//     console.warn(
//       "next-password-protect not installed, password protection disabled"
//     );
//   }
// }

export default WrappedApp;

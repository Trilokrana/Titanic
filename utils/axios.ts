import _axios from "axios";
import * as Sentry from "@sentry/nextjs";
import supabase from "./supabase";

const Axios = _axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_URL || "", // Backend API base URL
  withCredentials: true, // Enable cookies for backend authentication
});

Axios.interceptors.request.use(
  async (config) => {
    const { data } = await supabase.auth.getSession();
    const accessToken = data.session?.access_token;

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

Axios.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const isBrowser = typeof window !== "undefined";

    // Capture all API errors to Sentry (except 401 which is expected for auth)
    if (error.response?.status !== 401) {
      Sentry.captureException(error, {
        tags: {
          errorType: "api_error",
          statusCode: error.response?.status,
        },
        contexts: {
          api: {
            url: error.config?.url,
            method: error.config?.method,
            statusCode: error.response?.status,
            responseData: error.response?.data,
          },
        },
      });
    }

    if (error.response?.status === 401) {
      if (isBrowser) {
        const hostname = window.location.hostname || "";
        console.log(hostname);
        if (hostname.includes("dev") || hostname.includes("localhost")) {
          // message.error("Authentication failed!");
          console.log("Authentication failed!");
        }
        console.log("Authentication failed!");
      }

      const isOnSignInPage =
        isBrowser &&
        (window.location.pathname.endsWith("/sign-in") ||
          window.location.pathname.endsWith("/choose-password") ||
          window.location.pathname.endsWith("/choose-member-password") ||
          window.location.pathname.endsWith("/accept-invite"));

      if (isBrowser && !isOnSignInPage) {
        let signInPath = "/sign-in";

        const currentPathWithSearch =
          window.location.pathname + window.location.search;
        // Strip leading /en from the redirect path (e.g. /en/dashboard -> /dashboard)
        const sanitizedPathWithSearch = currentPathWithSearch.replace(
          /^\/en(?=\/|$)/,
          ""
        );

        const hasLocalePrefix = window.location.pathname.startsWith("/en");

        if (
          window.location.pathname?.length > 3 &&
          !window.location.search.includes("redirect=") &&
          !hasLocalePrefix
        ) {
          signInPath += `?redirect=${encodeURIComponent(sanitizedPathWithSearch)}`;
        }

        const redirectToSignIn = () => {
          window.location.href = signInPath;
        };

        setTimeout(redirectToSignIn, 1500); // Delay in milliseconds
      }

      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);

export default Axios;

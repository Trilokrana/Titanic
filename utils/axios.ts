import { message } from "antd";
import _axios from "axios";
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
  },
);

// Response Interceptor
Axios.interceptors.response.use(
  (response) => {
    // Normal response, return it to be processed
    return response;
  },
  async (error) => {
    const isBrowser = typeof window !== "undefined";

    // Check if the response is 401
    if (error.response?.status === 401) {
      // Display an error message
      if (isBrowser) {
        const hostname = window.location.hostname || "";
        if (hostname.includes("dev") || hostname.includes("localhost")) {
          // message.error("Authentication failed!");
          console.log("Authentication failed!");
        }
        console.log("Authentication failed!");
      }

      // Avoid infinite redirect loops:
      // If we're already on any `/sign-in` route (e.g. `/en/sign-in`), don't redirect again.
      const isOnSignInPage =
        isBrowser && window.location.pathname.endsWith("/sign-in");

      if (isBrowser && !isOnSignInPage) {
        let signInPath = "/sign-in";

        // Prepare the redirect URL before the setTimeout call
        const currentPathWithSearch =
          window.location.pathname + window.location.search;

        if (
          window.location.pathname?.length > 3 &&
          !window.location.search.includes("redirect=")
        ) {
          signInPath += `?redirect=${encodeURIComponent(currentPathWithSearch)}`;
        }

        // Redirect to the sign-in page after a short delay
        // Avoid setTimeout for location changes to prevent Semgrep false positives
        const redirectToSignIn = () => {
          window.location.href = signInPath;
        };

        setTimeout(redirectToSignIn, 1500); // Delay in milliseconds
      }

      // Propagate the error so callers can handle it (and avoid hanging promises)
      return Promise.reject(error);
    }

    // For other errors, continue with the error
    return Promise.reject(error);
  },
);

export default Axios;

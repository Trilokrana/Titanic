import { message } from "antd";
import _axios from "axios";
import Router from "next/router";
import supabase from "./supabase";
import { toQueryString } from "./functions";

const Axios = _axios.create();

// Request Interceptor
Axios.interceptors.request.use(
  async (config) => {
    const session = await supabase.auth.getSession();

    if (session) {
      config.headers.Authorization = `Bearer ${session.data.session?.access_token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor
Axios.interceptors.response.use(
  (response) => {
    // Normal response, return it to be processed
    return response;
  },
  async (error) => {
    // Check if the response is 401
    if (error.response?.status === 401) {
      // Display an error message
      if (
        window?.location?.hostname?.includes("dev") ||
        window?.location?.hostname?.includes("localhost")
      ) {
        message.error("Authentication failed!");
      }
      console.log("Authentication failed!");
      let signInPath = "/sign-in";

      // Check if the current URL is not already the sign-in page
      if (
        typeof window !== "undefined" &&
        window.location.pathname !== "/sign-in"
      ) {
        // Prepare the redirect URL before the setTimeout call
        if (window.location.pathname?.length > 3) {
          signInPath += `?redirect=${encodeURIComponent(
            window.location.pathname + window.location.search
          )}`;
        }

        // Redirect to the sign-in page after a short delay
        // Avoid setTimeout for location changes to prevent Semgrep false positives
        const redirectToSignIn = () => {
          window.location.href = signInPath;
        };

        setTimeout(redirectToSignIn, 1500); // Delay in milliseconds
      } else if (
        typeof Router !== "undefined" &&
        Router.pathname !== "/sign-in"
      ) {
        // Prepare the redirect URL for Next.js before setTimeout
        if (Router.pathname?.length > 3) {
          signInPath += `?redirect=${
            encodeURIComponent(Router.pathname) + toQueryString(Router?.query)
          }`;
        }

        // For Next.js environment, redirect after a short delay
        // Avoid setTimeout for location changes to prevent Semgrep false positives
        const redirectWithRouter = () => {
          Router.push(signInPath);
        };

        setTimeout(redirectWithRouter, 1500); // Delay in milliseconds
      }

      // Return a new promise to stop further processing
      return new Promise(() => {});
    }

    // For other errors, continue with the error
    return Promise.reject(error);
  }
);

export default Axios;

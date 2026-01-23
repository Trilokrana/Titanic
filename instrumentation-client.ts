import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.SENTRY_DSN,

  // Adds request headers and IP for users
  sendDefaultPii: true,

  // Performance monitoring
  tracesSampleRate: process.env.NODE_ENV === "development" ? 1.0 : 0.1,

  // Session Replay
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,

  // Logs
  enableLogs: true,

  integrations: [Sentry.replayIntegration()],
});

// Export hook so Sentry can instrument client-side navigations
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;

// Global error handlers to catch all unhandled errors
if (typeof window !== "undefined") {
  // Catch unhandled JavaScript errors
  window.addEventListener("error", (event) => {
    Sentry.captureException(event.error || new Error(event.message), {
      tags: {
        errorType: "unhandled_error",
      },
      contexts: {
        error: {
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
        },
      },
    });
  });

  // Catch unhandled promise rejections
  window.addEventListener("unhandledrejection", (event) => {
    Sentry.captureException(event.reason, {
      tags: {
        errorType: "unhandled_promise_rejection",
      },
    });
  });
}

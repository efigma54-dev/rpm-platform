// Sentry integration - requires @sentry/react package
// Install with: npm install @sentry/react
// Uncomment when package is installed and VITE_SENTRY_DSN is configured

// import * as Sentry from "@sentry/react";

// if (import.meta.env.PROD) {
//   Sentry.init({
//     dsn: import.meta.env.VITE_SENTRY_DSN || "",
//     integrations: [
//       Sentry.browserTracingIntegration(),
//       Sentry.replayIntegration(),
//     ],
//     tracesSampleRate: 1.0,
//     replaysSessionSampleRate: 0.1,
//     replaysOnErrorSampleRate: 1.0,
//     environment: import.meta.env.MODE,
//   });
// }

// export default Sentry;

export default null;

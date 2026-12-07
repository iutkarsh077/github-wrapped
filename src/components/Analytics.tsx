import Script from "next/script";

/** Google Tag Manager container. A public ID, not a secret. */
export const GTM_ID = "GTM-KSBLRLWM";

/**
 * Google Tag Manager / Analytics. Production builds only, so `next dev` traffic
 * never reaches the reports.
 * lazyOnload: loads when the browser is idle, so it stays off the critical path
 * (Lighthouse performance 92 with afterInteractive, 94-96 with lazyOnload).
 */
export function Analytics() {
  if (process.env.NODE_ENV !== "production") return null;
  return (
    <>
      <Script id="gtm-init" strategy="lazyOnload">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });`}
      </Script>
      <Script
        id="gtm"
        src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
        strategy="lazyOnload"
      />
    </>
  );
}

/** Fallback for visitors with JavaScript disabled (goes right after <body>). */
export function AnalyticsNoScript() {
  if (process.env.NODE_ENV !== "production") return null;
  return (
    <noscript>
      <iframe
        src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
        height="0"
        width="0"
        style={{ display: "none", visibility: "hidden" }}
        title="Google Tag Manager"
      />
    </noscript>
  );
}

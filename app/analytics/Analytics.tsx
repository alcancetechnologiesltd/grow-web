/**
 * Google Tag Manager and Google Analytics 4, with Google Consent Mode v2.
 *
 * GTM container GTM-T8BPCGGJ loads on every page except /auth/* (so Tag
 * Manager and Tag Assistant can find it) and fires the GA4 tag for measurement ID
 * G-7J5XRZMHX2. Analytics and ads storage start "denied" and switch to
 * "granted" only when the visitor accepts analytics in the cookie banner
 * (the ga_consent cookie), or straight away on later visits once accepted.
 *
 * Rendered in the root layout's <head> so it is in the first HTML response.
 */
export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-T8BPCGGJ";
export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_ID || "G-7J5XRZMHX2";

/**
 * Pages where Google's scripts never load: sign-in, sign-up, verification
 * and password reset, whose links carry an email address and a one-time
 * code. Also matched in the browser (GtmRouteGate), so keep it a plain
 * regular expression.
 */
export const NO_ANALYTICS_PATH = /^\/auth(\/|$)/;

// Defines window.__growStartGtm and calls it unless this page is under
// /auth. GtmRouteGate calls it again after a client-side navigation away
// from /auth, so a visit that started there is still measured afterwards.
const bootstrap = `
(function () {
var started = false;
window.__growStartGtm = function () {
  if (started) return;
  started = true;
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  window.gtag = gtag;
  var granted = /(^|;)\\s*ga_consent=granted/.test(document.cookie);
  gtag('consent', 'default', {
    analytics_storage: granted ? 'granted' : 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    wait_for_update: 500
  });
  gtag('js', new Date());
  window.addEventListener('ga_consent_change', function (e) {
    var v = e.detail === 'granted' ? 'granted' : 'denied';
    gtag('consent', 'update', { analytics_storage: v });
    dataLayer.push({ event: 'consent_update', analytics_consent: v });
  });
  (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
  new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
  j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
  'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
  })(window,document,'script','dataLayer','${GTM_ID}');
};
if (!${NO_ANALYTICS_PATH.toString()}.test(location.pathname)) window.__growStartGtm();
})();
`;

/** The GTM loader, for <head>. */
export function GtmHead() {
  if (!GTM_ID) return null;
  return (
    <script
      id="gtm-bootstrap"
      dangerouslySetInnerHTML={{ __html: bootstrap }}
    />
  );
}

/** GTM's fallback for browsers without JavaScript, right after <body>. */
export function GtmNoScript() {
  if (!GTM_ID) return null;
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

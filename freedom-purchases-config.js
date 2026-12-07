/* Freedom — public RevenueCat SDK config only.
   Use the RevenueCat Apple public SDK key (appl_…).
   Never put secret API keys, App Store Connect private keys, or shared secrets here.

   Production Release uses applePublicSdkKey.
   Freedom Dev (Debug) must use applePublicSdkKeyDev only — never the production key.
   Leave applePublicSdkKeyDev empty until a separate RevenueCat iOS app + public key
   exist for com.yakondot.freedom.dev (see native/CAPACITOR-IOS.md). */
window.FREEDOM_PURCHASES = {
  /* Apple public SDK key from RevenueCat → production iOS app → API keys. */
  applePublicSdkKey: "appl_aJQTfBycvAHKnyfWuiGlIfPtDqW",
  /* Dev public SDK key — intentionally empty until separate Dev RC app is configured. */
  applePublicSdkKeyDev: "",
  entitlementId: "pro",
  offeringId: "default",
  monthlyPackageId: "$rc_monthly",
  productId: "freedom.monthly"
};

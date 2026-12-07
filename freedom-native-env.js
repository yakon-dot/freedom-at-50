/* Freedom native build flavor.
   Production / PWA default. Xcode Debug overwrites App/public/freedom-native-env.js
   at build time so Freedom Dev never inherits the production flavor.

   unlockPremiumWithoutPurchases is Debug / Freedom Dev only. Production and PWA
   must keep it false so the subscription gate never grants a free Premium override. */
window.FREEDOM_NATIVE_ENV = {
  flavor: "production",
  isDevBuild: false,
  bundleId: "com.yakondot.freedom",
  unlockPremiumWithoutPurchases: false
};

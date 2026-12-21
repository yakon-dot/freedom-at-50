# Freedom — Capacitor iOS (preparation)

Freedom remains a static PWA on GitHub Pages. Capacitor adds a separate native iOS shell that loads a staged copy of the same web assets.

## Bundle identifiers (production + Freedom Dev)

`capacitor.config.json` stays locked to **production** forever (Capacitor sync reads this file):

- **App name:** `Freedom`
- **Bundle ID:** `com.yakondot.freedom`

Xcode then splits identities by configuration (re-applied after every `cap:sync`):

| Configuration | Bundle ID | Display name | App icon | Devices |
|---------------|-----------|--------------|----------|---------|
| **Release** | `com.yakondot.freedom` | `Freedom` | `AppIcon` | iPhone only (`TARGETED_DEVICE_FAMILY = 1`) |
| **Debug** | `com.yakondot.freedom.dev` | `Freedom Dev` | `AppIconDev` (existing yellow-dot icon + DEV ribbon) | iPhone + iPad (`TARGETED_DEVICE_FAMILY = 1,2`) |

V2 Phase 1 enables native iPad on **Freedom Dev (Debug)** only. Production Release stays iPhone-only until adaptive iPad UI is approved for ship. `apply-ios-dev-identity.mjs` re-applies this device-family split after every `cap:sync`.

Apple Developer App ID `com.yakondot.freedom.dev` (description **Freedom Dev**) is registered on the same team. Debug and Release can be installed side by side; each app has its own sandbox, so financial storage, native mirror, local notifications, and backup cache stay separate without renaming storage keys.

### Capacitor sync safeguard

`npx cap sync ios` rewrites **every** `PRODUCT_BUNDLE_IDENTIFIER` in `project.pbxproj` and hardcodes `CFBundleDisplayName` from `capacitor.config.json`. Never put the `.dev` bundle ID into `capacitor.config.json` — that would stamp Dev onto Release too.

`npm run cap:sync` therefore runs:

1. `cap:prepare`
2. `npx cap sync ios`
3. `node scripts/apply-ios-dev-identity.mjs` — restores Debug → `.dev` / `Freedom Dev` / `AppIconDev`, keeps Release production, and restores `Info.plist` display name to `$(FREEDOM_DISPLAY_NAME)`.

Display names come from `ios/debug.xcconfig` and `ios/release.xcconfig`. An Xcode Run Script phase writes `App/public/freedom-native-env.js` per configuration so Debug sets `isDevBuild: true`, `bundleId: "com.yakondot.freedom.dev"`, and `unlockPremiumWithoutPurchases: true`. Release writes production values with the unlock flag **false**.

Archive / TestFlight / App Store **only** from the **Release** configuration.

## Safe areas / splash layout

- `ios.contentInset` is **`never`**. Freedom already uses `viewport-fit=cover` and CSS `env(safe-area-inset-*)` (same model as the PWA). Capacitor’s `automatic` scroll-view inset can resize the WebView a frame or two after launch, which made the loading logo briefly sit too high and then jump down.
- The particle splash waits for a stable splash padding/viewport signature before sampling the logo position so assembly targets match the final CSS center. Animation duration and visuals are unchanged.

## Environment requirements

- Node.js 20+ (22+ fine)
- Xcode 26.6+ with iOS Simulator support
- Point the active developer directory at full Xcode, not Command Line Tools:

```bash
sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
```

If Xcode lives elsewhere (for example Downloads), use that path instead.

- CocoaPods is **not** required. This project uses Swift Package Manager (`npx cap add ios` default in Capacitor 8).

## Commands

```bash
npm install
npm run cap:prepare            # copies PWA assets → www/ (gitignored)
npm run cap:sync               # prepare + sync ios + re-apply Dev/production identities
npm run test:ios-dev-identity  # assert production lock + Debug Dev split + Cap sync repair
npm run cap:open               # opens the Xcode project
```

Or open directly:

```bash
open ios/App/App.xcodeproj
```

In Xcode: select the **Debug** configuration for Freedom Dev (`com.yakondot.freedom.dev`), or **Release** for production branding. Prefer Debug for day-to-day V2 work so the App Store app is not overwritten.

After any change to root web files that should appear in the native app:

```bash
npm run cap:sync
```

## What stays untouched

- Root `index.html`, `service-worker.js`, manifest, push config, and wallpapers remain the GitHub Pages / PWA source of truth.
- No framework rewrite.
- Demo Mode, onboarding, calculations, companion copy, and Web Push code paths are not migrated in this step.

## RevenueCat subscriptions (native only)

- Dashboard setup (product `freedom.monthly`, entitlement `pro`, offering `default`) lives outside this repo.
- JS service: `freedom-native-purchases.js` + public config `freedom-purchases-config.js`.
- Phase 2 gate/UI: `freedom-subscription-gate.js` — paywall after companion selection, Restore Purchases, Demo escape, and personal read-only when Premium is inactive.
- Uses `@revenuecat/purchases-capacitor` via Capacitor SPM. `CapApp-SPM.swift` retains `PurchasesPlugin` so it is not dead-stripped.
- Put only **Apple public SDK keys** (`appl_…`) in `freedom-purchases-config.js`. Never commit secret API keys.
- PWA / GitHub Pages: purchases no-op; full personal access remains (no paywall / read-only).
- Paywall terms come from App Store product fields (`priceString`, intro offer), not hardcoded prices.
- After web changes: `npm run cap:sync`, then verify production purchases on a device with a Sandbox Apple ID using a **Release** build.

### Freedom Dev must not use production RevenueCat

Debug builds set `FREEDOM_NATIVE_ENV.isDevBuild = true`. `freedom-native-purchases.js` then:

- Uses **only** `applePublicSdkKeyDev`
- Never falls back to `applePublicSdkKey`
- Rejects a Dev key that equals the production key (`dev-key-is-production`)
- Returns `missing-dev-api-key` while `applePublicSdkKeyDev` is empty (current state)

Production Release behaviour is unchanged.

### Freedom Dev Premium override (no purchase / no RevenueCat)

For V2 feature work on Freedom Dev, the subscription gate can grant full Premium locally when **all** of these are true:

- Native platform
- `FREEDOM_NATIVE_ENV.isDevBuild === true` (or `flavor === "dev"`)
- `FREEDOM_NATIVE_ENV.bundleId === "com.yakondot.freedom.dev"`
- `FREEDOM_NATIVE_ENV.unlockPremiumWithoutPurchases === true`

That path skips the paywall, unlocks personal writes (Journeys, Goals, Pensions, Notes), and **does not** call RevenueCat or write a fake entitlement into `freedom50-entitlement-cache-v1`. Production Release env, forged unlock flags on the production bundle id, and the PWA cannot activate the override (`npm run test:subscription-gate` covers this).

`npm run cap:sync` copies **production** `freedom-native-env.js` into `ios/App/App/public`. `scripts/apply-ios-dev-identity.mjs` then runs `scripts/write-freedom-dev-native-env.mjs` so staged iOS web assets keep the Debug override. Any incremental `rsync` of `public/` into an installed Debug `.app` must use that repaired tree (see `npm run cap:ipad-incremental` and `npm run verify:freedom-dev-env` in `AGENTS.md`).

### Configuration required before enabling Dev subscription testing

Do **not** paste the production public SDK key into `applePublicSdkKeyDev`. Before enabling Dev purchases, complete outside this repo:

1. In RevenueCat, add a **second iOS app** with bundle ID `com.yakondot.freedom.dev`.
2. Copy that app’s **Apple public SDK key** (`appl_…`) into `applePublicSdkKeyDev` only.
3. Prefer a **separate** Store product for Dev (for example `freedom.dev.monthly`) attached to the Dev RC app / offering, still mapped to entitlement `pro` if desired — avoids Restore confusion with production.
4. Optional safer first step: Xcode **StoreKit Configuration** file for offline paywall UI testing with no Sandbox/ASC traffic.
5. For Sandbox: create matching IAP on a Dev App Store Connect listing (internal only; do not submit Freedom Dev), then test with a Sandbox Apple ID on a Debug install.
6. Re-run `npm run test:native-purchases` and `npm run test:ios-dev-identity` after filling `applePublicSdkKeyDev`.

## Encrypted backup export (native)

- PWA export still uses a browser download (`<a download>`).
- WKWebView does **not** honour that download attribute, which made export appear to close with no file.
- Native export writes the same encrypted JSON to the app **Cache** directory via Filesystem, then opens the iOS share sheet through `@capacitor/share` so the file can be saved to Files / iCloud Drive.
- Envelope format, password rules and restore decryption are unchanged. `SharePlugin` is SPM-anchored like Filesystem.

## Native storage safeguard

- **Live store (unchanged):** WebView `localStorage` (`freedom50-mobile-v1` + onboarding/companion meta keys). GitHub Pages / PWA behaviour is unchanged — `freedom-native-storage.js` no-ops unless `Capacitor.isNativePlatform()` is true.
- **Native mirror:** `@capacitor/filesystem` file `freedom-native-mirror-v1.json` in the app **Data** directory (iOS Documents sandbox). Chosen instead of Preferences/UserDefaults because Apple documents UserDefaults as unencrypted and unsuitable for personal/sensitive data.
- **SPM linking:** `CapApp-SPM/Sources/CapApp-SPM/CapApp-SPM.swift` retains a live `FilesystemPlugin` reference so Capacitor’s `packageClassList` + `NSClassFromString` registration can find the class. Depending on the package in `Package.swift` alone is not enough — unused SPM plugin classes can be dead-stripped, which surfaces in JS as `filesystem-unavailable`.
- **On save (native only):** after a successful `localStorage` write, Freedom mirrors state + backup meta keys on a **serialized write queue** (newest localStorage snapshot wins). The “Saved locally ✓” toast appears only if the mirror write also succeeds; mirror failure shows the existing save-failure warning.
- **On launch (native only):** hydrate finishes **before** the first interactive render/saves. Personal `persist()` stays blocked until ready. Valid localStorage usually wins; an empty local shell does **not** overwrite a richer valid mirror. Missing/corrupt/unreadable localStorage restores from a valid mirror and reloads.
- **Encrypted Backup & export** remains the off-device recovery path (password-protected). Restore reloads only after the native mirror write succeeds. Reset / fresh-start clears the native mirror **first** and aborts visibly if that clear fails.

### Privacy / security

- The native mirror is **plaintext JSON** inside the app sandbox, covered by iOS Data Protection for app container files (available after first unlock). It is **not** application-level encrypted.
- Risk accepted for automatic recovery without a password when WebView storage is cleared. Off-device or shared copies should still use encrypted Backup & export.
- Uninstalling the app removes localStorage and the mirror. Device backups may include the sandbox file depending on the user’s backup settings.
- **Privacy Manifests (required-reason APIs):** Freedom’s App target Swift (`AppDelegate` / `SceneDelegate`) does not call Apple’s required-reason APIs. Bundled SDKs already ship their own `PrivacyInfo.xcprivacy` (Capacitor / Cordova empty declarations; RevenueCat + PurchasesHybridCommon declare UserDefaults `CA92.1` and purchase-history collection for app functionality, tracking false). No speculative app-level Privacy Manifest was added for unused APIs.
- **Reset Freedom** cancels native local reminder schedules before wiping personal storage, in addition to clearing the native mirror and Web Push unsubscribe on PWA.

## Native monthly reminders (local notifications)

- **PWA path (unchanged):** Web Push + service worker + Cloudflare Worker (`0 17 28-31 * *` UTC, last calendar day only).
- **Native iOS path:** `@capacitor/local-notifications` schedules the next 12 end-of-month reminders at **17:00 local** on-device. No APNs, no Worker changes, no extra server cost.
- Why local (not APNs): Freedom’s reminder is a fixed monthly cadence with fixed copy. Local scheduling matches that without push certificates, Worker APNs integration, or ongoing push delivery cost. Trade-off: iOS may drop far-future local schedules if the app is unused for a long time — Freedom re-schedules the rolling 12-month window whenever reminders stay on and the app opens.
- **SPM linking:** `CapApp-SPM.swift` also retains `LocalNotificationsPlugin.self` (same dead-strip pattern as Filesystem).
- Tap handling uses the existing Home + one-shot companion check-in path (`freedomOpenHomeFromReminder` / `FreedomMonthlyReminderCheckIn`). Native and Web Push are mutually exclusive at runtime (`freedomRemindersNativeAvailable()`).
- **Apple Developer Program:** installing on a real iPhone / App Store still needs a paid membership (already required for the native shell). Local notifications do **not** need the Push Notifications capability, APNs keys, or App Store Connect push setup. Those are only required if Freedom later moves to remote APNs.
- **Signing:** `DEVELOPMENT_TEAM` is committed for Automatic Signing on this Mac (`W4Q27CK54T`). Debug uses the Freedom Dev App ID (`com.yakondot.freedom.dev`); Release keeps production.
- **Disable / reschedule:** turning reminders off cancels every pending/delivered Freedom reminder (monthly ids + test id) discovered via `getPending` / delivered lists — not `cancelAll`, so unrelated notifications stay. Reschedule writes the new 12-month set first, then removes Freedom orphans, so a failed refresh cannot wipe active reminders while the UI still says they are on. Disable only flips the preference after cancel succeeds.

## After cloning

`ios/App/App/public` is gitignored (Capacitor default). Always run sync before opening Xcode:

```bash
npm install
npm run cap:sync
npm run cap:open
```

## Verification limits

- `npm run cap:sync` and the Capacitor staging test are verified with Node.
- Full Xcode compile/run was **not** completed in the agent environment: the active developer directory was Command Line Tools, and Xcode 26.6 was present under Downloads (`/Users/uxdesigner/Downloads/Xcode.app`). Point `xcode-select` at full Xcode, then build once locally so SPM can resolve `capacitor-swift-pm` 8.6.2.

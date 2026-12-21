/**
 * Write Freedom Dev FREEDOM_NATIVE_ENV into staged iOS web public (Debug only).
 * cap:sync copies production flavor from repo root; this restores Dev Premium override
 * without changing committed freedom-native-env.js or Release enforcement.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const DEV_NATIVE_ENV_BODY = `/* Generated for Freedom Dev simulator/device installs — do not commit. */
window.FREEDOM_NATIVE_ENV = {
  flavor: "dev",
  isDevBuild: true,
  bundleId: "com.yakondot.freedom.dev",
  unlockPremiumWithoutPurchases: true
};
`;

export function assertFreedomDevNativeEnv(text, label = "freedom-native-env.js") {
  if (!/unlockPremiumWithoutPurchases:\s*true/.test(text)) {
    throw new Error(`${label} missing unlockPremiumWithoutPurchases: true`);
  }
  if (!/isDevBuild:\s*true/.test(text)) {
    throw new Error(`${label} missing isDevBuild: true`);
  }
  if (!/com\.yakondot\.freedom\.dev/.test(text)) {
    throw new Error(`${label} missing Dev bundle id`);
  }
}

const targets = process.argv.slice(2);
const paths =
  targets.length > 0
    ? targets.map((p) => path.resolve(p))
    : [path.join(root, "ios", "App", "App", "public", "freedom-native-env.js")];

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  for (const fp of paths) {
    fs.mkdirSync(path.dirname(fp), { recursive: true });
    fs.writeFileSync(fp, DEV_NATIVE_ENV_BODY, "utf8");
  }
  console.log("PASS: Freedom Dev native env (" + paths.length + " path(s))");
}
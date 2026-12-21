/**
 * Assert Freedom Dev Premium override is present in the installed simulator app bundle.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { assertFreedomDevNativeEnv } from "./write-freedom-dev-native-env.mjs";

const simId = process.env.FREEDOM_IPAD_SIM_ID || "AC49CC8D-847F-43F1-BBDF-357D643EEFC4";
const bundleId = "com.yakondot.freedom.dev";

const container = execFileSync("xcrun", ["simctl", "get_app_container", simId, bundleId, "app"], {
  encoding: "utf8"
}).trim();
const envPath = path.join(container, "public", "freedom-native-env.js");
const text = fs.readFileSync(envPath, "utf8");
assertFreedomDevNativeEnv(text, envPath);
console.log("PASS: installed Freedom Dev native env on", simId);
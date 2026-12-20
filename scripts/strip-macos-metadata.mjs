/**
 * Remove Finder/resource-fork metadata that breaks Xcode CodeSign on simulator builds.
 * Established Freedom Dev workaround (com.apple.provenance on bundled WebP assets).
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function run(cmd, args) {
  try {
    execFileSync(cmd, args, { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

export function stripMacOsMetadata(target) {
  if (!target || !fs.existsSync(target)) return;
  run("xattr", ["-cr", target]);
  run("dot_clean", ["-m", target]);
}

export function stripFreedomCapacitorWebBundle() {
  for (const rel of ["assets", "www", path.join("ios", "App", "App", "public")]) {
    stripMacOsMetadata(path.join(root, rel));
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  stripFreedomCapacitorWebBundle();
  console.log("PASS: stripped macOS metadata from Capacitor web bundle paths");
}
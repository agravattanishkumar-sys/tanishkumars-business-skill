#!/usr/bin/env node
/**
 * Cross-Manifest, Packaging & Publish Readiness Verifier.
 * Audits package.json, server.json, .claude-plugin/plugin.json, gemini-extension.json,
 * .mcp.json, and SKILL.md for version parity, zero external dependencies,
 * valid file paths, and npm publish readiness.
 *
 * Usage:
 *   node scripts/verify_manifests.mjs
 *   node scripts/verify_manifests.mjs --npm-dry-run
 */
import assert from "node:assert/strict";
import { execFileSync, execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(REPO_ROOT, rel), "utf8"));
}

export function verifyRepoManifests({ runNpmDryRun = false } = {}) {
  const pkg = readJson("package.json");
  const serverJson = readJson("server.json");
  const claudePlugin = readJson(path.join(".claude-plugin", "plugin.json"));
  const geminiExt = readJson("gemini-extension.json");
  const mcpJson = readJson(".mcp.json");
  const skillMd = fs.readFileSync(path.join(REPO_ROOT, "SKILL.md"), "utf8");

  assert.equal(Object.keys(pkg.dependencies || {}).length, 0, "dependencies must remain empty");
  assert.equal(pkg.license, "MIT");
  assert.equal(pkg.version, serverJson.version, "package.json and server.json versions must match");
  assert.equal(pkg.version, claudePlugin.version, "package.json and plugin.json versions must match");
  assert.equal(pkg.version, geminiExt.version, "package.json and gemini-extension.json versions must match");
  assert.equal(serverJson.packages?.[0]?.identifier, pkg.name, "server.json package identifier must match pkg.name");
  assert.equal(serverJson.packages?.[0]?.version, pkg.version, "server.json package version must match pkg.version");

  assert.ok(Array.isArray(pkg.files) && pkg.files.includes("SKILL.md") && pkg.files.includes("server.json"), "package.json files whitelist missing critical files");

  for (const [binName, binTarget] of Object.entries(pkg.bin || {})) {
    const abs = path.resolve(REPO_ROOT, binTarget);
    assert.ok(fs.existsSync(abs), `Missing bin target for ${binName}: ${binTarget}`);
  }

  assert.ok(
    JSON.stringify(mcpJson).includes("scripts/mcp_server.mjs"),
    ".mcp.json must reference scripts/mcp_server.mjs"
  );
  assert.ok(
    JSON.stringify(geminiExt).includes("scripts/mcp_server.mjs"),
    "gemini-extension.json must reference scripts/mcp_server.mjs"
  );
  assert.ok(skillMd.startsWith("---"), "SKILL.md must start with YAML frontmatter");

  let npmDryRunFiles = null;
  if (runNpmDryRun) {
    const out =
      process.platform === "win32"
        ? execSync("npm pack --dry-run --json", { cwd: REPO_ROOT, encoding: "utf8" })
        : execFileSync("npm", ["pack", "--dry-run", "--json"], {
            cwd: REPO_ROOT,
            encoding: "utf8",
          });
    const parsed = JSON.parse(out);
    npmDryRunFiles = parsed?.[0]?.files?.length ?? null;
  }

  return {
    passed: true,
    version: pkg.version,
    packageName: pkg.name,
    filesWhitelisted: pkg.files.length,
    npmDryRunFiles,
  };
}

const isMain =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMain) {
  if (process.argv.includes("--help") || process.argv.includes("-h")) {
    console.log("Usage: node scripts/verify_manifests.mjs [--npm-dry-run]");
    process.exit(0);
  }
  const res = verifyRepoManifests({ runNpmDryRun: process.argv.includes("--npm-dry-run") });
  console.log(JSON.stringify(res, null, 2));
}

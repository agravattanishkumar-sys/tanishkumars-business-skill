#!/usr/bin/env node
/**
 * Package clean upload-ready ZIP bundles in dist/:
 *   1) dist/business-validator-skill.zip  -> Upload directly to Claude.ai / Claude Desktop Skills UI
 *   2) dist/business-validator-plugin.zip -> Full repo + .claude-plugin + Web Simulator + CLI + MCP bundle
 *
 * Usage:
 *   node scripts/package_skill.mjs
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

const SKILL_ITEMS = [
  "SKILL.md",
  "LICENSE",
  "references",
  "scripts",
  "data",
  "examples",
];

const SKILL_EXCLUDED_FILES = new Set(["package_skill.mjs", "eval_harness.mjs"]);

const PLUGIN_ITEMS = [
  "README.md",
  ...SKILL_ITEMS,
  ".claude-plugin",
  ".mcp.json",
  "gemini-extension.json",
  "assets",
  "bin",
  "package.json",
  "server.json",
  "CHANGELOG.md",
  "web",
  "SECURITY.md",
  "CONTRIBUTING.md",
  "FOR-NON-TECH-FOUNDERS.md",
  "LAUNCH_KIT.md",
];

function copyFiltered(src, dest, excludedFiles = new Set()) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    const base = path.basename(src);
    if (base === ".git" || base === "node_modules" || base === "dist" || base.startsWith(".tmp-")) {
      return;
    }
    fs.mkdirSync(dest, { recursive: true });
    for (const child of fs.readdirSync(src)) {
      if (excludedFiles.has(child)) continue;
      copyFiltered(path.join(src, child), path.join(dest, child), excludedFiles);
    }
    return;
  }
  if (excludedFiles.has(path.basename(src))) return;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function collectFiles(rootDir, basePrefix) {
  const out = [];
  function walk(dir, rel) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const nextRel = rel ? `${rel}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(full, nextRel);
      else out.push({ full, zipName: `${basePrefix}/${nextRel}` });
    }
  }
  walk(rootDir, "");
  return out;
}

function zipFolder(sourceFolder, zipOutPath) {
  if (fs.existsSync(zipOutPath)) {
    fs.unlinkSync(zipOutPath);
  }
  const files = collectFiles(sourceFolder, path.basename(sourceFolder));
  const localChunks = [];
  const centralChunks = [];
  let offset = 0;

  for (const { full, zipName } of files) {
    const raw = fs.readFileSync(full);
    const compressed = zlib.deflateRawSync(raw);
    const nameBuf = Buffer.from(zipName, "utf8");
    const checksum = crc32(raw);

    // Local file header (30 bytes)
    const lfh = Buffer.alloc(30);
    lfh.writeUInt32LE(0x04034b50, 0);
    lfh.writeUInt16LE(20, 4); // version needed 2.0
    lfh.writeUInt16LE(0x0800, 6); // UTF-8 filename flag
    lfh.writeUInt16LE(8, 8); // deflate
    lfh.writeUInt16LE(0, 10);
    lfh.writeUInt16LE(0x5421, 12);
    lfh.writeUInt32LE(checksum, 14);
    lfh.writeUInt32LE(compressed.length, 18);
    lfh.writeUInt32LE(raw.length, 22);
    lfh.writeUInt16LE(nameBuf.length, 26);
    lfh.writeUInt16LE(0, 28);

    localChunks.push(lfh, nameBuf, compressed);

    // Central directory header (46 bytes)
    const cdh = Buffer.alloc(46);
    cdh.writeUInt32LE(0x02014b50, 0);
    cdh.writeUInt16LE(0x031e, 4); // UNIX-compatible attributes
    cdh.writeUInt16LE(20, 6);
    cdh.writeUInt16LE(0x0800, 8); // UTF-8 flag
    cdh.writeUInt16LE(8, 10); // deflate
    cdh.writeUInt16LE(0, 12);
    cdh.writeUInt16LE(0x5421, 14);
    cdh.writeUInt32LE(checksum, 16);
    cdh.writeUInt32LE(compressed.length, 20);
    cdh.writeUInt32LE(raw.length, 24);
    cdh.writeUInt16LE(nameBuf.length, 28);
    cdh.writeUInt16LE(0, 30);
    cdh.writeUInt16LE(0, 32);
    cdh.writeUInt16LE(0, 34);
    cdh.writeUInt16LE(0, 36);
    cdh.writeUInt32LE(0, 38);
    cdh.writeUInt32LE(offset, 42);

    centralChunks.push(cdh, nameBuf);
    offset += 30 + nameBuf.length + compressed.length;
  }

  const centralSize = centralChunks.reduce((acc, b) => acc + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralSize, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  fs.writeFileSync(zipOutPath, Buffer.concat([...localChunks, ...centralChunks, eocd]));
}

export function buildReleaseZips() {
  const distDir = path.join(REPO_ROOT, "dist");
  const stagingDir = path.join(distDir, ".staging");
  fs.rmSync(stagingDir, { recursive: true, force: true });
  fs.mkdirSync(distDir, { recursive: true });

  const skillStageRoot = path.join(stagingDir, "skill", "business-validator");
  for (const item of SKILL_ITEMS) {
    const src = path.join(REPO_ROOT, item);
    if (fs.existsSync(src)) {
      copyFiltered(src, path.join(skillStageRoot, item), SKILL_EXCLUDED_FILES);
    }
  }
  const skillZipPath = path.join(distDir, "business-validator-skill.zip");
  zipFolder(skillStageRoot, skillZipPath);

  const pluginStageRoot = path.join(stagingDir, "plugin", "business-validator-plugin");
  for (const item of PLUGIN_ITEMS) {
    const src = path.join(REPO_ROOT, item);
    if (fs.existsSync(src)) {
      copyFiltered(src, path.join(pluginStageRoot, item));
    }
  }
  const pluginZipPath = path.join(distDir, "business-validator-plugin.zip");
  zipFolder(pluginStageRoot, pluginZipPath);

  fs.rmSync(stagingDir, { recursive: true, force: true });
  return {
    skillZipPath,
    skillZipBytes: fs.statSync(skillZipPath).size,
    pluginZipPath,
    pluginZipBytes: fs.statSync(pluginZipPath).size,
  };
}

export function syncLocalSkillDir(targetDir = path.join(os.homedir(), ".claude", "skills", "business-validator")) {
  fs.rmSync(targetDir, { recursive: true, force: true });
  fs.mkdirSync(targetDir, { recursive: true });
  for (const item of SKILL_ITEMS) {
    const src = path.join(REPO_ROOT, item);
    if (fs.existsSync(src)) {
      copyFiltered(src, path.join(targetDir, item), SKILL_EXCLUDED_FILES);
    }
  }
  return targetDir;
}

const isMain =
  Boolean(process.argv[1]) &&
  (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}` ||
    process.argv[1].endsWith("package_skill.mjs"));

if (isMain) {
  if (process.argv.includes("--help") || process.argv.includes("-h")) {
    console.log(
      "Usage: node scripts/package_skill.mjs [--sync-local] [--help]  (builds ZIPs & optionally syncs ~/.claude/skills/business-validator)"
    );
    process.exit(0);
  }
  const out = buildReleaseZips();
  console.log("Created release ZIP archives:");
  console.log(`  1. Claude Skill ZIP  : ${out.skillZipPath} (${out.skillZipBytes} bytes)`);
  console.log(`  2. Full Plugin ZIP   : ${out.pluginZipPath} (${out.pluginZipBytes} bytes)`);
  if (process.argv.includes("--sync-local")) {
    const synced = syncLocalSkillDir();
    console.log(`  3. Synced Claude Skill dir: ${synced}`);
  }
}

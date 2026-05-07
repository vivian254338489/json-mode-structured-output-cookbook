import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const ignoredDirs = new Set([".git", "node_modules", "coverage", "dist"]);
const ignoredFiles = new Set(["package-lock.json"]);

const secretPatterns = [
  /sk-[A-Za-z0-9_-]{20,}/,
  /OPENAI_API_KEY\s*=\s*(?!replace-with-your-key)[^\s]+/,
  /OPENAI_COMPATIBLE_API_KEY\s*=\s*(?!replace-with-your-key)[^\s]+/,
  /api[_-]?key\s*[:=]\s*["']?(?!replace-with-your-key)[A-Za-z0-9_-]{16,}/i,
  /bearer\s+[A-Za-z0-9._-]{20,}/i
];

function listFiles(dir) {
  const entries = readdirSync(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!ignoredDirs.has(entry.name)) {
        files.push(...listFiles(join(dir, entry.name)));
      }
      continue;
    }

    if (!ignoredFiles.has(entry.name)) {
      files.push(join(dir, entry.name));
    }
  }

  return files;
}

const findings = [];

for (const file of listFiles(root)) {
  if (statSync(file).size > 512_000) continue;

  const text = readFileSync(file, "utf8");
  for (const pattern of secretPatterns) {
    if (pattern.test(text)) {
      findings.push(relative(root, file));
      break;
    }
  }
}

if (findings.length > 0) {
  console.error("Potential secrets found:");
  for (const finding of findings) console.error(`- ${finding}`);
  process.exit(1);
}

console.log("No potential secrets found.");

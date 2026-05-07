import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

const requiredFiles = [
  "README.md",
  "package.json",
  "scripts/check.js",
  "scripts/scan-secrets.js",
  "docs/setup.md",
  "docs/utm-links.md",
  "docs/publish-checklist.md",
  "examples/schema-retry.js",
  "examples/valid-json-check.js",
  ".env.example",
  ".gitignore",
  "LICENSE",
  ".github/ISSUE_TEMPLATE/bug_report.md",
  ".github/ISSUE_TEMPLATE/recipe_request.md"
];

const riskyWords = [
  ["official", "partner"].join(" "),
  ["guaran", "teed"].join(""),
  ["unlim", "ited"].join(""),
  ["cheap", "est"].join("")
];

const ignoredDirs = new Set([".git", "node_modules", "coverage", "dist"]);

function listFiles(dir) {
  const entries = readdirSync(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = join(dir, entry.name);

    if (entry.isDirectory()) {
      if (!ignoredDirs.has(entry.name)) files.push(...listFiles(fullPath));
      continue;
    }

    files.push(fullPath);
  }

  return files;
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

for (const file of requiredFiles) {
  if (!existsSync(join(root, file))) fail(`Missing required file: ${file}`);
}

for (const file of listFiles(root)) {
  if (statSync(file).size > 512_000) continue;

  const rel = relative(root, file);
  const text = readFileSync(file, "utf8").toLowerCase();

  for (const riskyWord of riskyWords) {
    if (text.includes(riskyWord)) {
      fail(`Risky word found in ${rel}: ${riskyWord}`);
    }
  }
}

for (const example of ["examples/valid-json-check.js", "examples/schema-retry.js"]) {
  const result = spawnSync(process.execPath, [join(root, example)], {
    cwd: root,
    encoding: "utf8"
  });

  if (result.status !== 0) {
    console.error(result.stdout);
    console.error(result.stderr);
    fail(`Example failed: ${example}`);
  }
}

const scan = spawnSync(process.execPath, [join(root, "scripts/scan-secrets.js")], {
  cwd: root,
  encoding: "utf8"
});

if (scan.status !== 0) {
  console.error(scan.stdout);
  console.error(scan.stderr);
  fail("Secret scan failed.");
}

console.log("All cookbook checks passed.");

#!/usr/bin/env node

/**
 * List Files with Missing Translations
 *
 * This script lists all files that contain missing translation keys
 */

const fs = require("fs");
const path = require("path");

// Configuration
const MESSAGES_DIR = path.join(__dirname, "../messages");
const SOURCE_DIRS = [
  path.join(__dirname, "../app"),
  path.join(__dirname, "../components"),
  path.join(__dirname, "../data"),
  path.join(__dirname, "../utils"),
  path.join(__dirname, "../hooks"),
];

// Get all translation files
function getTranslationFiles() {
  const files = fs.readdirSync(MESSAGES_DIR);
  return files
    .filter((file) => file.endsWith(".json"))
    .map((file) => ({
      lang: file.replace(".json", ""),
      path: path.join(MESSAGES_DIR, file),
    }));
}

// Load translation file
function loadTranslations(filePath) {
  try {
    const content = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    console.error(`Error loading ${filePath}:`, error.message);
    return {};
  }
}

// Get all TypeScript/TSX files recursively
function getAllSourceFiles(dir, fileList = []) {
  if (!fs.existsSync(dir)) {
    return fileList;
  }

  const files = fs.readdirSync(dir);

  files.forEach((file) => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      if (!["node_modules", ".next", ".git", "dist", "build"].includes(file)) {
        getAllSourceFiles(filePath, fileList);
      }
    } else if (file.match(/\.(tsx?|jsx?)$/)) {
      fileList.push(filePath);
    }
  });

  return fileList;
}

// Extract translation keys from a file
function extractTranslationKeys(filePath) {
  const content = fs.readFileSync(filePath, "utf-8");
  const keys = new Map(); // namespace -> Set of keys

  const useTranslationsRegex = /useTranslations\(["']([^"']+)["']\)/g;
  const tCallRegex = /t\(["']([^"']+)["']\)/g;
  const tTemplateRegex = /t\(`([^`]+)`\)/g;

  let match;
  const namespaces = new Set();

  while ((match = useTranslationsRegex.exec(content)) !== null) {
    namespaces.add(match[1]);
  }

  if (namespaces.size === 0) {
    const varNamespaceRegex = /const\s+t\s*=\s*useTranslations\(([^)]+)\)/g;
    while ((match = varNamespaceRegex.exec(content)) !== null) {
      const namespaceVar = match[1].trim().replace(/["']/g, "");
      if (namespaceVar.match(/^[A-Za-z][A-Za-z0-9_]*$/)) {
        namespaces.add(namespaceVar);
      }
    }
  }

  const tCalls = [];

  while ((match = tCallRegex.exec(content)) !== null) {
    tCalls.push(match[1]);
  }

  while ((match = tTemplateRegex.exec(content)) !== null) {
    tCalls.push(match[1]);
  }

  if (namespaces.size > 0) {
    namespaces.forEach((namespace) => {
      if (!keys.has(namespace)) {
        keys.set(namespace, new Set());
      }
      tCalls.forEach((key) => {
        keys.get(namespace).add(key);
      });
    });
  }

  return keys;
}

// Get nested value from object using dot notation
function getNestedValue(obj, keyPath) {
  const keys = keyPath.split(".");
  let value = obj;

  for (const key of keys) {
    if (value && typeof value === "object" && key in value) {
      value = value[key];
    } else {
      return undefined;
    }
  }

  return value;
}

// Check if a key exists in translations
function keyExists(translations, namespace, key) {
  if (key.includes(".")) {
    return getNestedValue(translations, key) !== undefined;
  }

  if (translations[namespace] && translations[namespace][key] !== undefined) {
    return true;
  }

  if (translations[key] !== undefined) {
    return true;
  }

  return false;
}

// Main function
function listFilesWithMissingTranslations() {
  console.log("🔍 Scanning for files with missing translations...\n");

  const translationFiles = getTranslationFiles();
  const translations = {};
  translationFiles.forEach(({ lang, path: filePath }) => {
    translations[lang] = loadTranslations(filePath);
  });

  const sourceFiles = [];
  SOURCE_DIRS.forEach((dir) => {
    const files = getAllSourceFiles(dir);
    sourceFiles.push(...files);
  });

  const filesWithMissing = new Map(); // file -> Array of missing keys

  sourceFiles.forEach((filePath) => {
    try {
      const keys = extractTranslationKeys(filePath);
      if (keys.size === 0) return;

      const missingInFile = [];

      keys.forEach((keySet, namespace) => {
        if (namespace === "__UNKNOWN__") return;

        keySet.forEach((key) => {
          // Check if missing in any language
          let isMissing = false;
          translationFiles.forEach(({ lang }) => {
            if (!keyExists(translations[lang], namespace, key)) {
              isMissing = true;
            }
          });

          if (isMissing) {
            missingInFile.push(`${namespace}.${key}`);
          }
        });
      });

      if (missingInFile.length > 0) {
        filesWithMissing.set(filePath, missingInFile);
      }
    } catch (error) {
      // Silently skip errors
    }
  });

  // Build output lines
  const outputLines = [];
  outputLines.push("=".repeat(80));
  outputLines.push(
    `📄 FILES WITH MISSING TRANSLATIONS (${filesWithMissing.size} files)`
  );
  outputLines.push("=".repeat(80));
  outputLines.push("");

  // Sort by number of missing keys (descending)
  const sortedFiles = Array.from(filesWithMissing.entries()).sort(
    (a, b) => b[1].length - a[1].length
  );

  sortedFiles.forEach(([filePath, missingKeys]) => {
    const relPath = path.relative(process.cwd(), filePath);
    outputLines.push(`📄 ${relPath}`);
    outputLines.push(`   ${missingKeys.length} missing translation(s)`);
    outputLines.push("");
  });

  outputLines.push("=".repeat(80));
  outputLines.push(
    `Total: ${sortedFiles.length} files with missing translations`
  );
  outputLines.push("=".repeat(80));

  // Write to console
  outputLines.forEach((line) => console.log(line));

  // Write to file
  const outputPath = path.join(process.cwd(), "missing-translations.txt");
  fs.writeFileSync(outputPath, outputLines.join("\n"), "utf-8");
  console.log(`\n✅ Report saved to: ${outputPath}`);
}

try {
  listFilesWithMissingTranslations();
} catch (error) {
  console.error("❌ Error:", error.message);
  process.exit(1);
}

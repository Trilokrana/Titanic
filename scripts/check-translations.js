#!/usr/bin/env node

/**
 * Translation Checker Script
 *
 * This script scans the codebase for translation keys and checks if they exist
 * in all translation files (en.json, de.json, etc.)
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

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
      // Skip node_modules, .next, and other build directories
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

  // Match useTranslations("namespace") or useTranslations('namespace')
  const useTranslationsRegex = /useTranslations\(["']([^"']+)["']\)/g;

  // Match t("key") or t('key') - handle both single and double quotes
  // Also handle template literals and nested calls
  const tCallRegex = /t\(["']([^"']+)["']\)/g;

  // Also match t(`key`) for template literals (though less common)
  const tTemplateRegex = /t\(`([^`]+)`\)/g;

  let match;
  const namespaces = new Set();

  // Find all namespaces used in this file
  while ((match = useTranslationsRegex.exec(content)) !== null) {
    namespaces.add(match[1]);
  }

  // If no explicit namespace found, check for default patterns
  // Some files might use a variable namespace
  if (namespaces.size === 0) {
    // Check for patterns like: const t = useTranslations(namespace)
    const varNamespaceRegex = /const\s+t\s*=\s*useTranslations\(([^)]+)\)/g;
    while ((match = varNamespaceRegex.exec(content)) !== null) {
      const namespaceVar = match[1].trim().replace(/["']/g, "");
      // If it's a string literal, add it
      if (namespaceVar.match(/^[A-Za-z][A-Za-z0-9_]*$/)) {
        namespaces.add(namespaceVar);
      }
    }
  }

  // Extract all t() calls
  const tCalls = [];

  // Regular string calls
  while ((match = tCallRegex.exec(content)) !== null) {
    tCalls.push(match[1]);
  }

  // Template literal calls
  while ((match = tTemplateRegex.exec(content)) !== null) {
    tCalls.push(match[1]);
  }

  // For each namespace found, associate all t() calls
  // If multiple namespaces, we can't be sure which one is used for which key
  // So we'll associate all keys with all namespaces found in the file
  if (namespaces.size > 0) {
    namespaces.forEach((namespace) => {
      if (!keys.has(namespace)) {
        keys.set(namespace, new Set());
      }
      tCalls.forEach((key) => {
        keys.get(namespace).add(key);
      });
    });
  } else if (tCalls.length > 0) {
    // If we found t() calls but no namespace, mark as unknown
    if (!keys.has("__UNKNOWN__")) {
      keys.set("__UNKNOWN__", new Set());
    }
    tCalls.forEach((key) => {
      keys.get("__UNKNOWN__").add(key);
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

// Check if a key exists in translations (supports nested keys)
function keyExists(translations, namespace, key) {
  // Check for nested keys (e.g., "Dashboard.hero_text")
  if (key.includes(".")) {
    return getNestedValue(translations, key) !== undefined;
  }

  // Check in namespace
  if (translations[namespace] && translations[namespace][key] !== undefined) {
    return true;
  }

  // Also check if key is a direct property (for flat structures)
  if (translations[key] !== undefined) {
    return true;
  }

  return false;
}

// Main function
function checkTranslations() {
  console.log("🔍 Scanning codebase for translation keys...\n");

  // Get all translation files
  const translationFiles = getTranslationFiles();
  console.log(
    `📁 Found ${translationFiles.length} translation file(s): ${translationFiles.map((f) => f.lang).join(", ")}\n`
  );

  // Load all translation files
  const translations = {};
  translationFiles.forEach(({ lang, path: filePath }) => {
    translations[lang] = loadTranslations(filePath);
  });

  // Get all source files
  const sourceFiles = [];
  SOURCE_DIRS.forEach((dir) => {
    const files = getAllSourceFiles(dir);
    sourceFiles.push(...files);
  });

  console.log(`📄 Scanning ${sourceFiles.length} source files...\n`);

  // Extract all translation keys from source files
  const allKeys = new Map(); // namespace -> Set of keys
  const fileKeyMap = new Map(); // file -> Map(namespace -> Set of keys)

  sourceFiles.forEach((filePath) => {
    try {
      const keys = extractTranslationKeys(filePath);
      if (keys.size > 0) {
        fileKeyMap.set(filePath, keys);
        keys.forEach((keySet, namespace) => {
          if (!allKeys.has(namespace)) {
            allKeys.set(namespace, new Set());
          }
          keySet.forEach((key) => {
            allKeys.get(namespace).add(key);
          });
        });
      }
    } catch (error) {
      console.error(`Error processing ${filePath}:`, error.message);
    }
  });

  console.log(
    `✅ Found ${Array.from(allKeys.values()).reduce((sum, set) => sum + set.size, 0)} translation key(s) across ${allKeys.size} namespace(s)\n`
  );

  // Check for missing translations
  const missingTranslations = {};
  const missingFilesMap = new Map(); // file -> Set of missing keys (namespace.key)
  let totalMissing = 0;

  translationFiles.forEach(({ lang }) => {
    missingTranslations[lang] = {};

    allKeys.forEach((keys, namespace) => {
      if (namespace === "__UNKNOWN__") {
        // For unknown namespaces, we can't check properly
        return;
      }

      const missing = [];
      keys.forEach((key) => {
        if (!keyExists(translations[lang], namespace, key)) {
          missing.push(key);
          totalMissing++;
        }
      });

      if (missing.length > 0) {
        missingTranslations[lang][namespace] = missing;

        // Track which files have these missing keys
        fileKeyMap.forEach((fileKeys, filePath) => {
          const fileNamespaceKeys = fileKeys.get(namespace);
          if (fileNamespaceKeys) {
            missing.forEach((missingKey) => {
              if (fileNamespaceKeys.has(missingKey)) {
                if (!missingFilesMap.has(filePath)) {
                  missingFilesMap.set(filePath, new Set());
                }
                missingFilesMap.get(filePath).add(`${namespace}.${missingKey}`);
              }
            });
          }
        });
      }
    });
  });

  // Report results
  console.log("=".repeat(80));
  console.log("📊 TRANSLATION CHECK RESULTS");
  console.log("=".repeat(80));
  console.log();

  if (totalMissing === 0) {
    console.log("✅ All translations are present! No missing keys found.\n");
  } else {
    console.log(`❌ Found ${totalMissing} missing translation(s):\n`);

    translationFiles.forEach(({ lang }) => {
      const missing = missingTranslations[lang];
      const missingCount = Object.values(missing).reduce(
        (sum, keys) => sum + keys.length,
        0
      );

      if (missingCount > 0) {
        console.log(`\n🌐 ${lang.toUpperCase()} (${missingCount} missing):`);
        console.log("-".repeat(80));

        Object.entries(missing).forEach(([namespace, keys]) => {
          console.log(
            `\n  📦 Namespace: "${namespace}" (${keys.length} missing)`
          );
          keys.forEach((key) => {
            console.log(`     ❌ Missing: ${namespace}.${key}`);
          });
        });
      } else {
        console.log(`\n✅ ${lang.toUpperCase()}: All translations present!`);
      }
    });
  }

  // Show summary by namespace
  console.log("\n" + "=".repeat(80));
  console.log("📋 SUMMARY BY NAMESPACE");
  console.log("=".repeat(80));
  console.log();

  const namespaceStats = {};
  allKeys.forEach((keys, namespace) => {
    if (namespace === "__UNKNOWN__") {
      return;
    }

    namespaceStats[namespace] = {
      total: keys.size,
      missing: {},
    };

    translationFiles.forEach(({ lang }) => {
      const missing = missingTranslations[lang][namespace] || [];
      namespaceStats[namespace].missing[lang] = missing.length;
    });
  });

  Object.entries(namespaceStats)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .forEach(([namespace, stats]) => {
      const missingCounts = Object.values(stats.missing).reduce(
        (sum, count) => sum + count,
        0
      );
      const status = missingCounts === 0 ? "✅" : "❌";
      console.log(
        `${status} ${namespace}: ${stats.total} key(s), ${missingCounts} missing`
      );
    });

  // Show files with missing translations
  if (missingFilesMap.size > 0) {
    console.log("\n" + "=".repeat(80));
    console.log("📄 FILES WITH MISSING TRANSLATIONS");
    console.log("=".repeat(80));
    console.log();

    // Sort files by number of missing keys (descending)
    const sortedFiles = Array.from(missingFilesMap.entries()).sort(
      (a, b) => b[1].size - a[1].size
    );

    sortedFiles.forEach(([filePath, missingKeys]) => {
      const relPath = path.relative(process.cwd(), filePath);
      console.log(`  📄 ${relPath} (${missingKeys.size} missing key(s))`);

      // Show first 5 missing keys, then "... and X more" if there are more
      const missingKeysArray = Array.from(missingKeys).slice(0, 5);
      missingKeysArray.forEach((key) => {
        console.log(`     ❌ ${key}`);
      });

      if (missingKeys.size > 5) {
        console.log(`     ... and ${missingKeys.size - 5} more`);
      }
      console.log();
    });
  }

  // Show files with unknown namespaces
  if (allKeys.has("__UNKNOWN__")) {
    console.log("\n" + "=".repeat(80));
    console.log("⚠️  FILES WITH UNKNOWN NAMESPACES");
    console.log("=".repeat(80));
    console.log();

    fileKeyMap.forEach((keys, filePath) => {
      if (keys.has("__UNKNOWN__")) {
        const relPath = path.relative(process.cwd(), filePath);
        console.log(`  📄 ${relPath}`);
        console.log(
          `     Found ${keys.get("__UNKNOWN__").size} translation key(s) but couldn't determine namespace`
        );
      }
    });
  }

  console.log("\n" + "=".repeat(80));

  // Exit with error code if there are missing translations
  if (totalMissing > 0) {
    process.exit(1);
  }
}

// Run the script
try {
  checkTranslations();
} catch (error) {
  console.error("❌ Error:", error.message);
  console.error(error.stack);
  process.exit(1);
}

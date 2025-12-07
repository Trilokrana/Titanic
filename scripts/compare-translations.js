#!/usr/bin/env node

/**
 * Compare Old and New Translation Files
 *
 * This script compares translations from the old codebase (justscale-website)
 * with the new codebase (linkbroker-frontend) and lists missing translations.
 */

const fs = require("fs");
const path = require("path");

// Paths
const OLD_EN_PATH =
  "c:/Users/Abhis/Desktop/justscale-website/locales/en/global.json";
const OLD_DE_PATH =
  "c:/Users/Abhis/Desktop/justscale-website/locales/de/global.json";
const NEW_EN_PATH = path.join(__dirname, "../messages/en.json");
const NEW_DE_PATH = path.join(__dirname, "../messages/de.json");
const OUTPUT_PATH = path.join(
  __dirname,
  "../missing-translations-comparison.txt"
);

// Load JSON file
function loadJSON(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      console.warn(`⚠️  File not found: ${filePath}`);
      return {};
    }
    const content = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    console.error(`❌ Error loading ${filePath}:`, error.message);
    return {};
  }
}

// Flatten nested object to get all keys (with dot notation)
function flattenObject(obj, prefix = "", result = {}) {
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const newKey = prefix ? `${prefix}.${key}` : key;
      if (
        typeof obj[key] === "object" &&
        obj[key] !== null &&
        !Array.isArray(obj[key])
      ) {
        flattenObject(obj[key], newKey, result);
      } else {
        result[newKey] = obj[key];
      }
    }
  }
  return result;
}

// Get all keys from an object (including nested)
function getAllKeys(obj) {
  const flat = flattenObject(obj);
  return Object.keys(flat);
}

// Check if a key exists in the new structure (supports nested lookup and namespace search)
function keyExistsInNew(newObj, oldKey) {
  // First try direct key match at top level
  if (newObj[oldKey] !== undefined) {
    return true;
  }

  // Flatten the new object to search all nested keys
  const flattenedNew = flattenObject(newObj);

  // Check if key exists in flattened structure
  if (flattenedNew[oldKey] !== undefined) {
    return true;
  }

  // Also check if key exists in any namespace (e.g., "global.key" or "Namespace.key")
  for (const newKey in flattenedNew) {
    // Check if the old key matches the end of any new key
    if (newKey.endsWith(`.${oldKey}`) || newKey === oldKey) {
      return true;
    }
    // Check if old key is a substring (for cases where namespace might be different)
    const parts = newKey.split(".");
    if (parts.includes(oldKey)) {
      return true;
    }
  }

  return false;
}

// Main comparison function
function compareTranslations() {
  console.log("🔍 Comparing old and new translations...\n");

  // Load all translation files
  const oldEn = loadJSON(OLD_EN_PATH);
  const oldDe = loadJSON(OLD_DE_PATH);
  const newEn = loadJSON(NEW_EN_PATH);
  const newDe = loadJSON(NEW_DE_PATH);

  console.log(`📁 Old EN: ${Object.keys(oldEn).length} keys`);
  console.log(`📁 Old DE: ${Object.keys(oldDe).length} keys`);
  console.log(`📁 New EN: ${Object.keys(newEn).length} top-level keys`);
  console.log(`📁 New DE: ${Object.keys(newDe).length} top-level keys\n`);

  // Get all keys from old translations
  const oldEnKeys = Object.keys(oldEn);
  const oldDeKeys = Object.keys(oldDe);

  // Find missing keys in new translations
  const missingInNewEn = [];
  const missingInNewDe = [];

  console.log("🔍 Checking English translations...");
  oldEnKeys.forEach((key) => {
    if (!keyExistsInNew(newEn, key)) {
      missingInNewEn.push({
        key,
        value: oldEn[key],
      });
    }
  });

  console.log("🔍 Checking German translations...");
  oldDeKeys.forEach((key) => {
    if (!keyExistsInNew(newDe, key)) {
      missingInNewDe.push({
        key,
        value: oldDe[key],
      });
    }
  });

  // Generate output
  const output = [];
  output.push("=".repeat(80));
  output.push("MISSING TRANSLATIONS COMPARISON");
  output.push(
    "Old Codebase (justscale-website) vs New Codebase (linkbroker-frontend)"
  );
  output.push("=".repeat(80));
  output.push("");
  output.push(`Generated: ${new Date().toISOString()}`);
  output.push("");

  output.push("=".repeat(80));
  output.push(`MISSING IN NEW ENGLISH (${missingInNewEn.length} keys)`);
  output.push("=".repeat(80));
  output.push("");

  if (missingInNewEn.length === 0) {
    output.push(
      "✅ All English translations from old codebase are present in new codebase!"
    );
  } else {
    missingInNewEn.forEach(({ key, value }) => {
      output.push(`Key: "${key}"`);
      output.push(`Value: "${value}"`);
      output.push("");
    });
  }

  output.push("");
  output.push("=".repeat(80));
  output.push(`MISSING IN NEW GERMAN (${missingInNewDe.length} keys)`);
  output.push("=".repeat(80));
  output.push("");

  if (missingInNewDe.length === 0) {
    output.push(
      "✅ All German translations from old codebase are present in new codebase!"
    );
  } else {
    missingInNewDe.forEach(({ key, value }) => {
      output.push(`Key: "${key}"`);
      output.push(`Value: "${value}"`);
      output.push("");
    });
  }

  output.push("");
  output.push("=".repeat(80));
  output.push("SUMMARY");
  output.push("=".repeat(80));
  output.push(`Total keys in old EN: ${oldEnKeys.length}`);
  output.push(`Total keys in old DE: ${oldDeKeys.length}`);
  output.push(`Missing in new EN: ${missingInNewEn.length}`);
  output.push(`Missing in new DE: ${missingInNewDe.length}`);
  output.push(
    `Coverage EN: ${(((oldEnKeys.length - missingInNewEn.length) / oldEnKeys.length) * 100).toFixed(2)}%`
  );
  output.push(
    `Coverage DE: ${(((oldDeKeys.length - missingInNewDe.length) / oldDeKeys.length) * 100).toFixed(2)}%`
  );
  output.push("=".repeat(80));

  // Write to file
  const outputText = output.join("\n");
  fs.writeFileSync(OUTPUT_PATH, outputText, "utf-8");

  console.log("\n" + "=".repeat(80));
  console.log("📊 COMPARISON RESULTS");
  console.log("=".repeat(80));
  console.log(`\n✅ Missing in new EN: ${missingInNewEn.length} keys`);
  console.log(`✅ Missing in new DE: ${missingInNewDe.length} keys`);
  console.log(`\n📄 Report saved to: ${OUTPUT_PATH}`);
  console.log("=".repeat(80));

  return {
    missingEn: missingInNewEn,
    missingDe: missingInNewDe,
  };
}

// Run the comparison
try {
  compareTranslations();
} catch (error) {
  console.error("❌ Error:", error.message);
  console.error(error.stack);
  process.exit(1);
}

#!/usr/bin/env node
/**
 * fix-encoding.mjs
 * Run from project root: node fix-encoding.mjs
 *
 * Scans all .tsx and .ts files in src/ and fixes corrupted
 * UTF-8 Spanish characters (Mojibake from Latin-1/Windows-1252).
 * Saves all files back as UTF-8.
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from "fs";
import { join, extname } from "path";

// Map of corrupted sequences → correct UTF-8 characters
// Order matters: longer sequences first to avoid partial replacement
const REPLACEMENTS = [
  // Two-byte sequences (most common Mojibake for Spanish)
  ["Ã¡", "á"],
  ["Ã©", "é"],
  ["Ã­", "í"],
  ["Ã³", "ó"],
  ["Ãº", "ú"],
  ["Ã±", "ñ"],
  ["Ã", "Á"],  // uppercase with cap Ã alone
  ["Ã‰", "É"],
  ["Ã", "Í"],  // careful — only if standalone
  ["Ã"", "Ó"],
  ["Ãš", "Ú"],
  ["Ã'", "Ñ"],
  // Punctuation
  ["Â·", "·"],
  ["Â¿", "¿"],
  ["Â¡", "¡"],
  ["Â«", "«"],
  ["Â»", "»"],
  ["â€œ", "\u201C"],  // left double quote "
  ["â€", "\u201D"],   // right double quote "
  ["â€˜", "\u2018"],  // left single quote '
  ["â€™", "\u2019"],  // right single quote '
  ["â€"", "\u2013"],  // en dash –
  ["â€"", "\u2014"],  // em dash —
  ["â€¦", "\u2026"],  // ellipsis …
  // Accented uppercase (less common)
  ["Ã€", "À"],
  ["Ãˆ", "È"],
  ["ÃŒ", "Ì"],
  ["Ã'", "Ò"],
  ["Ã™", "Ù"],
];

/**
 * Recursively collect all .ts and .tsx files under a directory.
 */
function collectFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      results.push(...collectFiles(full));
    } else if (stat.isFile()) {
      const ext = extname(full);
      if (ext === ".ts" || ext === ".tsx") {
        results.push(full);
      }
    }
  }
  return results;
}

/**
 * Apply all encoding replacements to a string.
 */
function fixEncoding(content) {
  let fixed = content;
  for (const [bad, good] of REPLACEMENTS) {
    // Use split/join for global replace (no regex needed, avoids escape issues)
    fixed = fixed.split(bad).join(good);
  }
  return fixed;
}

// ── Main ──────────────────────────────────────────────────────────────────────

const srcDir = join(process.cwd(), "src");
const files = collectFiles(srcDir);

let totalFixed = 0;
let totalFiles = 0;

for (const filePath of files) {
  const original = readFileSync(filePath, "utf-8");
  const fixed = fixEncoding(original);

  if (fixed !== original) {
    writeFileSync(filePath, fixed, "utf-8");
    console.log(`✓ Corregido: ${filePath.replace(process.cwd(), "")}`);
    totalFiles++;

    // Count replacements made
    for (const [bad] of REPLACEMENTS) {
      const count = (original.split(bad).length - 1);
      if (count > 0) totalFixed += count;
    }
  }
}

if (totalFiles === 0) {
  console.log("No se encontraron caracteres corruptos. Todo esta limpio.");
} else {
  console.log(
    `\nListo: ${totalFixed} caracteres corregidos en ${totalFiles} archivo(s).`
  );
}

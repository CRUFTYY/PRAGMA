#!/usr/bin/env node
/**
 * Detecta secuencias mojibake en archivos staged.
 * Maneja 2-byte (Latin-1) y 3/4-byte (Windows-1252).
 * Corre como pre-commit hook. Sale con código 1 si encuentra problemas.
 */
const { execSync } = require('child_process');
const fs = require('fs');

// Bytes 0x80-0x9F de Windows-1252 -> code points Unicode
const W1252_REVERSE = new Map([
  [0x20AC, 0x80], [0x201A, 0x82], [0x0192, 0x83], [0x201E, 0x84],
  [0x2026, 0x85], [0x2020, 0x86], [0x2021, 0x87], [0x02C6, 0x88],
  [0x2030, 0x89], [0x0160, 0x8A], [0x2039, 0x8B], [0x0152, 0x8C],
  [0x017D, 0x8E], [0x2018, 0x91], [0x2019, 0x92], [0x201C, 0x93],
  [0x201D, 0x94], [0x2022, 0x95], [0x2013, 0x96], [0x2014, 0x97],
  [0x02DC, 0x98], [0x2122, 0x99], [0x0161, 0x9A], [0x203A, 0x9B],
  [0x0153, 0x9C], [0x017E, 0x9E], [0x0178, 0x9F],
]);

function charToW1252Byte(cp) {
  if (cp <= 0x7F || (cp >= 0xA0 && cp <= 0xFF)) return cp;
  return W1252_REVERSE.get(cp) ?? null;
}

function hasMojibake(str) {
  for (let i = 0; i < str.length; i++) {
    const b0 = charToW1252Byte(str.codePointAt(i));
    if (b0 === null || b0 < 0xC0) continue;

    const seqLen = b0 >= 0xF0 ? 4 : b0 >= 0xE0 ? 3 : 2;
    const bytes = [b0];
    let j = i + 1;
    while (bytes.length < seqLen && j < str.length) {
      const b = charToW1252Byte(str.codePointAt(j));
      if (b !== null && b >= 0x80 && b < 0xC0) { bytes.push(b); j++; }
      else break;
    }
    if (bytes.length === seqLen) {
      const decoded = Buffer.from(bytes).toString('utf8');
      if (!decoded.includes('�')) return true;
    }
  }
  return false;
}

let stagedFiles;
try {
  stagedFiles = execSync('git diff --cached --name-only --diff-filter=ACM', { encoding: 'utf-8' })
    .trim()
    .split('\n')
    .filter(f => /\.(tsx?|jsx?|mdx?)$/.test(f));
} catch {
  process.exit(0);
}

const bad = [];
for (const file of stagedFiles) {
  if (!fs.existsSync(file)) continue;
  if (hasMojibake(fs.readFileSync(file, 'utf-8'))) bad.push(file);
}

if (bad.length > 0) {
  console.error('\nMojibake detectado (tildes/caracteres mal codificados):\n');
  bad.forEach(f => console.error('   ' + f));
  console.error('\nFixealo con: node scripts/fix-encoding.js\n');
  process.exit(1);
}

process.exit(0);

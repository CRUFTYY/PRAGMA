#!/usr/bin/env node
/**
 * Detecta secuencias mojibake (UTF-8 mal codificado como Latin-1) en archivos staged.
 * Corre como pre-commit hook. Sale con código 1 si encuentra problemas.
 */
const { execSync } = require('child_process');
const fs = require('fs');

const MOJIBAKE_RE = /[\xC0-\xFF][\x80-\xBF]/;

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
  const content = fs.readFileSync(file, 'utf-8');
  if (MOJIBAKE_RE.test(content)) bad.push(file);
}

if (bad.length > 0) {
  console.error('\n❌  Mojibake detectado (texto con tildes mal codificado):\n');
  bad.forEach(f => console.error('   ' + f));
  console.error('\nFixealo con: node scripts/fix-encoding.js\n');
  process.exit(1);
}

process.exit(0);

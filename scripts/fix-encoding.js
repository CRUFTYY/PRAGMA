#!/usr/bin/env node
/**
 * Corrige secuencias mojibake en archivos fuente.
 * Uso: node scripts/fix-encoding.js [archivo...]
 * Sin argumentos: escanea todo src/
 */
const fs = require('fs');
const path = require('path');

const MOJIBAKE_RE = /[\xC0-\xFF][\x80-\xBF]/g;

function fix(content) {
  return content.replace(MOJIBAKE_RE, match => {
    const bytes = Buffer.from([match.charCodeAt(0), match.charCodeAt(1)]);
    return bytes.toString('utf8');
  });
}

function scanDir(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && !['node_modules', '.git', '.next', 'dist'].includes(entry.name)) {
      files.push(...scanDir(full));
    } else if (entry.isFile() && /\.(tsx?|jsx?|mdx?)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

const targets = process.argv.slice(2).length
  ? process.argv.slice(2)
  : scanDir(path.join(__dirname, '../src'));

let fixed = 0;
for (const file of targets) {
  const original = fs.readFileSync(file, 'utf-8');
  if (!MOJIBAKE_RE.test(original)) continue;
  fs.writeFileSync(file, fix(original), 'utf-8');
  console.log('Fixed: ' + file);
  fixed++;
}

console.log(fixed ? `\n${fixed} archivo(s) corregido(s).` : 'Sin problemas encontrados.');

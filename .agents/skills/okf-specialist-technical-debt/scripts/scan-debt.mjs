#!/usr/bin/env node

import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

process.stdout.on('error', error => {
  if (error.code === 'EPIPE') process.exit(0);
  throw error;
});

const root = path.resolve(process.argv[2] || process.cwd());
const extensions = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.py', '.rb', '.go', '.rs', '.java', '.kt', '.kts', '.sh', '.yaml', '.yml', '.json', '.md']);
const excluded = /^(okf|\.git|\.agents|\.agent-rules|\.devin|\.claude|\.idea|\.yarn|node_modules|vendor|dist|build|coverage|\.next|\.cache)\//;
const files = execFileSync('git', ['-C', root, 'ls-files', '-z'], { encoding: 'utf8' })
  .split('\0')
  .filter(Boolean)
  .filter(file => !excluded.test(file) && extensions.has(path.extname(file)));

const patterns = {
  marker: /\b(TODO|FIXME|HACK|XXX|TEMPORARY)\b/g,
  deprecated: /@deprecated|\bdeprecated\b/gi,
  any: /(?:\bas\s+any\b|:\s*any\b|<any>)/g,
  console: /\bconsole\.(?:log|warn|error|debug|info)\s*\(/g,
  bypass: /\b(?:bypass|workaround|compatibility shim|soft-deprecated|best-effort mirror)\b/gi,
  disabledSafeguard: /\b(?:DISABLE_[A-Z_]+|contentSecurityPolicy:\s*false|eslint-disable)\b/g,
};
const findings = Object.fromEntries(Object.keys(patterns).map(key => [key, []]));
const testFiles = [];

for (const file of files) {
  let source;
  try {
    source = await readFile(path.join(root, file), 'utf8');
  } catch {
    continue;
  }
  if (/(?:^|\/)(?:__tests__|test|tests|spec|specs|cypress|acceptance-tests)(?:\/|$)|\.(?:test|spec|cy)\.[^.]+$/i.test(file)) testFiles.push(file);
  const lines = source.split('\n');
  for (const [category, pattern] of Object.entries(patterns)) {
    for (let index = 0; index < lines.length; index++) {
      pattern.lastIndex = 0;
      const matches = [...lines[index].matchAll(pattern)];
      for (const match of matches) {
        findings[category].push({ file, line: index + 1, match: match[0], text: lines[index].trim().slice(0, 240) });
      }
    }
  }
}

const counts = Object.fromEntries(Object.entries(findings).map(([key, items]) => [key, items.length]));
const result = { root, tracked_files_scanned: files.length, test_files: testFiles, counts, findings };
if (process.argv.includes('--json')) process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
else {
  process.stdout.write(`Tracked files scanned: ${files.length}\nTest files: ${testFiles.length}\n`);
  for (const [category, count] of Object.entries(counts)) process.stdout.write(`${category}: ${count}\n`);
  for (const [category, items] of Object.entries(findings)) {
    for (const item of items) process.stdout.write(`${category}\t${item.file}:${item.line}\t${item.text}\n`);
  }
}

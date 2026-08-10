#!/usr/bin/env node

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(process.argv[2] || process.cwd());
const okfRoot = path.basename(root) === 'okf' ? root : path.join(root, 'okf');

async function markdownFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await markdownFiles(entryPath));
    } else if (entry.isFile() && entry.name.endsWith('.md') && !['index.md', 'log.md'].includes(entry.name)) {
      files.push(entryPath);
    }
  }
  return files;
}

function parseFrontmatter(source) {
  const match = source.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!match) return null;
  const data = {};
  let listKey;
  for (const line of match[1].split('\n')) {
    const item = line.match(/^  -\s+(.*)$/);
    if (item && listKey) {
      data[listKey].push(unquote(item[1]));
      continue;
    }
    const field = line.match(/^([a-zA-Z_][\w-]*):(?:\s*(.*))?$/);
    if (!field) continue;
    const [, key, raw = ''] = field;
    if (raw === '') {
      data[key] = [];
      listKey = key;
    } else {
      data[key] = raw === '[]' ? [] : unquote(raw);
      listKey = undefined;
    }
  }
  return data;
}

function unquote(value) {
  const trimmed = value.trim();
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

const tagMap = new Map();
for (const file of await markdownFiles(okfRoot)) {
  const metadata = parseFrontmatter(await readFile(file, 'utf8'));
  if (!metadata || metadata.document_type === 'report' || !['anchor', 'catalog'].includes(metadata.document_type)) continue;
  if (!metadata.slug) continue;
  for (const tag of new Set(metadata.tags || [])) {
    if (!tagMap.has(tag)) tagMap.set(tag, new Set());
    tagMap.get(tag).add(metadata.slug);
  }
}

const lines = [];
for (const tag of [...tagMap.keys()].sort()) {
  lines.push(`### ${tag}`);
  for (const slug of [...tagMap.get(tag)].sort()) {
    lines.push(`- [${slug}](${slug}.md)`);
  }
  lines.push('');
}
process.stdout.write(`${lines.join('\n').trimEnd()}\n`);

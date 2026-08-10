#!/usr/bin/env node

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(process.argv[2] || process.cwd());
const okfRoot = path.basename(root) === 'okf' ? root : path.join(root, 'okf');
const format = process.argv.includes('--json') ? 'json' : 'tsv';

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
    const list = line.match(/^  -\s+(.*)$/);
    if (list && listKey) {
      data[listKey].push(unquote(list[1]));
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

const concepts = [];
for (const file of await markdownFiles(okfRoot)) {
  const source = await readFile(file, 'utf8');
  const metadata = parseFrontmatter(source);
  if (!metadata) continue;
  concepts.push({
    file: path.relative(root, file),
    slug: metadata.slug,
    title: metadata.title,
    description: metadata.description,
    area: metadata.area,
    document_type: metadata.document_type,
    tags: metadata.tags || [],
    related: metadata.related || [],
    owned_paths: metadata.owned_paths || [],
    aliases: metadata.aliases || [],
  });
}
concepts.sort((a, b) => `${a.document_type}\t${a.area}\t${a.slug}`.localeCompare(`${b.document_type}\t${b.area}\t${b.slug}`));

if (format === 'json') {
  process.stdout.write(`${JSON.stringify(concepts, null, 2)}\n`);
} else {
  const cell = value => String(value ?? '').replace(/\t/g, ' ').replace(/\r?\n/g, ' ');
  process.stdout.write('document_type\tarea\tslug\ttitle\tdescription\n');
  for (const concept of concepts) {
    process.stdout.write([concept.document_type, concept.area, concept.slug, concept.title, concept.description].map(cell).join('\t') + '\n');
  }
}

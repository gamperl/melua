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
    if (entry.isDirectory()) files.push(...await markdownFiles(entryPath));
    else if (entry.isFile() && entry.name.endsWith('.md') && !['index.md', 'log.md'].includes(entry.name)) files.push(entryPath);
  }
  return files;
}

function metadata(source) {
  const match = source.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!match) return null;
  const result = { related: [] };
  let key;
  for (const line of match[1].split('\n')) {
    const item = line.match(/^  -\s+(.*)$/);
    if (item && key) {
      result[key].push(item[1].replace(/^['"]|['"]$/g, ''));
      continue;
    }
    const field = line.match(/^([\w-]+):(?:\s*(.*))?$/);
    if (!field) continue;
    const raw = (field[2] || '').trim();
    if (!raw) {
      key = field[1];
      result[key] = [];
    } else {
      key = undefined;
      result[field[1]] = raw === '[]' ? [] : raw.replace(/^['"]|['"]$/g, '');
    }
  }
  return result;
}

const concepts = new Map();
for (const file of await markdownFiles(okfRoot)) {
  const source = await readFile(file, 'utf8');
  const data = metadata(source);
  if (['anchor', 'catalog'].includes(data?.document_type)) concepts.set(data.slug, { file, source, data });
}

const anchors = new Map([...concepts].filter(([, concept]) => concept.data.document_type === 'anchor'));
const findings = [];
for (const [slug, concept] of concepts) {
  for (const target of new Set(concept.data.related || [])) {
    if (!concepts.has(target)) {
      findings.push({ severity: 'error', code: 'REL-TARGET', slug, target, message: 'Related target is not an anchor or catalog.' });
    } else if (!new Set(concepts.get(target).data.related || []).has(slug)) {
      findings.push({ severity: 'error', code: 'REL-RECIPROCAL', slug, target, message: 'Related metadata is not bidirectional.' });
    }
  }
}
for (const [slug, anchor] of anchors) {
  const sections = ['## Relationships', '### Depends on', '### Referenced by', '### Related concepts'];
  for (const section of sections) {
    if (!anchor.source.includes(section)) findings.push({ severity: 'error', code: 'REL-SECTION', slug, section, message: `Missing ${section}.` });
  }
}

const result = { anchors: anchors.size, concepts: concepts.size, findings, errors: findings.filter(f => f.severity === 'error').length };
if (process.argv.includes('--json')) process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
else {
  process.stdout.write(`Anchors: ${result.anchors}\nErrors: ${result.errors}\n`);
  for (const finding of findings) process.stdout.write(`${finding.code} ${finding.slug}${finding.target ? ` -> ${finding.target}` : ''}: ${finding.message}\n`);
}
process.exitCode = result.errors ? 1 : 0;

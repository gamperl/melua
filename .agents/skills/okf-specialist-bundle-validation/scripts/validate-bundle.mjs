#!/usr/bin/env node

import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(process.argv[2] || process.cwd());
const okfRoot = path.basename(root) === 'okf' ? root : path.join(root, 'okf');
const findings = [];

async function markdownFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await markdownFiles(entryPath));
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(entryPath);
  }
  return files;
}

function unquote(value) {
  const trimmed = value.trim();
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) return trimmed.slice(1, -1);
  return trimmed;
}

function parseFlowMapping(raw) {
  const mapping = {};
  for (const pair of raw.trim().slice(1, -1).split(',')) {
    const entry = pair.match(/^\s*([a-zA-Z_][\w-]*)\s*:\s*(.*)$/);
    if (entry) mapping[entry[1]] = unquote(entry[2]);
  }
  return mapping;
}

function parseFrontmatter(source) {
  const match = source.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!match) return null;
  const data = {};
  let listKey;
  for (const line of match[1].split('\n')) {
    const item = line.match(/^  -\s+(.*)$/);
    if (item && listKey) {
      if (Array.isArray(data[listKey])) data[listKey].push(unquote(item[1]));
      continue;
    }
    const nested = line.match(/^ {2}([a-zA-Z_][\w-]*):\s*(.*)$/);
    if (nested && listKey) {
      if (Array.isArray(data[listKey]) && data[listKey].length === 0) data[listKey] = {};
      if (!Array.isArray(data[listKey])) {
        data[listKey][nested[1]] = unquote(nested[2]);
        continue;
      }
    }
    const field = line.match(/^([a-zA-Z_][\w-]*):(?:\s*(.*))?$/);
    if (!field) continue;
    const [, key, raw = ''] = field;
    if (raw === '') {
      data[key] = [];
      listKey = key;
    } else {
      const trimmed = raw.trim();
      if (trimmed === '[]') data[key] = [];
      else if (trimmed.startsWith('{') && trimmed.endsWith('}')) data[key] = parseFlowMapping(trimmed);
      else data[key] = unquote(raw);
      listKey = undefined;
    }
  }
  return { data, body: source.slice(match[0].length), frontmatter: match[1] };
}

function add(severity, code, file, message, line = 1) {
  findings.push({ severity, code, file, line, message });
}

async function exists(file) {
  try {
    await stat(file);
    return true;
  } catch {
    return false;
  }
}

const concepts = [];
const reserved = [];
for (const file of await markdownFiles(okfRoot)) {
  const relative = path.relative(okfRoot, file).split(path.sep).join('/');
  const source = await readFile(file, 'utf8');
  if (['index.md', 'log.md'].includes(path.basename(file))) {
    reserved.push({ file, relative, source });
    continue;
  }
  const parsed = parseFrontmatter(source);
  if (!parsed) {
    add('error', 'META-FRONTMATTER', relative, 'Concept has no parseable frontmatter block.');
    continue;
  }
  concepts.push({ file, relative, slug: relative.slice(0, -3), source, ...parsed });
}

const required = ['type', 'title', 'description', 'area', 'slug', 'generated', 'tags', 'document_type'];
const roles = new Set(['anchor', 'catalog', 'report']);
const actor = /^(?:human|process):\S+$|^[^\s/]+\/[^\s/]+$/;
for (const concept of concepts) {
  for (const key of required) if (!(key in concept.data)) add('error', 'META-REQUIRED', concept.relative, `Missing required field ${key}.`);
  const generated = concept.data.generated;
  if ('generated' in concept.data) {
    if (typeof generated !== 'object' || Array.isArray(generated)) add('error', 'META-GENERATED', concept.relative, 'Field generated must be a mapping with by and at.');
    else {
      if (!actor.test(generated.by || '')) add('error', 'META-GENERATED-BY', concept.relative, `generated.by ${generated.by || '(missing)'} does not follow the actor convention.`);
      if (Number.isNaN(Date.parse(generated.at || ''))) add('error', 'META-GENERATED-AT', concept.relative, `generated.at ${generated.at || '(missing)'} is not an ISO 8601 datetime.`);
    }
  }
  if (concept.data.slug !== concept.slug) add('error', 'META-SLUG', concept.relative, `Slug ${concept.data.slug || '(missing)'} does not mirror ${concept.slug}.`);
  if (!roles.has(concept.data.document_type)) add('error', 'META-ROLE', concept.relative, `Invalid document_type ${concept.data.document_type || '(missing)'}.`);
  const expectedArea = concept.slug.includes('/') ? concept.slug.split('/')[0] : 'meta';
  if (concept.data.area !== expectedArea) add('error', 'META-AREA', concept.relative, `Area ${concept.data.area || '(missing)'} does not match ${expectedArea}.`);
  const h1 = concept.body.match(/^# (.+)$/m)?.[1]?.trim();
  if (!h1 || h1 !== concept.data.title) add('error', 'META-TITLE', concept.relative, `First H1 ${h1 || '(missing)'} does not match title ${concept.data.title || '(missing)'}.`);
  if (concept.data.document_type === 'report' && (!concept.slug.startsWith('_report/') || JSON.stringify(concept.data.related || []) !== '[]')) add('error', 'REPORT-CONTRACT', concept.relative, 'Reports must live directly under _report and use related: [].');
  if (concept.slug.startsWith('_report/') && concept.data.document_type !== 'report') add('error', 'REPORT-PLACEMENT', concept.relative, 'Only reports may live under _report.');
  if (concept.data.document_type === 'anchor') {
    for (const heading of ['## Relationships', '### Depends on', '### Referenced by', '### Related concepts']) {
      if (!concept.body.includes(heading)) add('error', 'REL-SECTION', concept.relative, `Missing ${heading}.`);
    }
  }
}

for (const file of reserved) {
  const parsed = file.source.startsWith('---\n') ? parseFrontmatter(file.source) : null;
  if (file.relative !== 'index.md') {
    if (parsed) add('error', 'INDEX-FRONTMATTER', file.relative, 'Only the bundle-root index may carry frontmatter.');
    continue;
  }
  const keys = parsed ? Object.keys(parsed.data) : [];
  if (!parsed || !parsed.data.okf_version) add('error', 'INDEX-VERSION', file.relative, 'Root index must declare okf_version in frontmatter.');
  else if (keys.length > 1) add('error', 'INDEX-FRONTMATTER', file.relative, `Root index frontmatter must declare only okf_version; found ${keys.join(', ')}.`);
}

const bySlug = new Map(concepts.map(concept => [concept.slug, concept]));
for (const concept of concepts) {
  for (const target of new Set(concept.data.related || [])) {
    if (!bySlug.has(target)) add('error', 'REL-TARGET', concept.relative, `Related target ${target} does not exist.`);
    else if (!new Set(bySlug.get(target).data.related || []).has(concept.slug)) add('error', 'REL-RECIPROCAL', concept.relative, `Related target ${target} does not link back.`);
  }
  for (const match of concept.body.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
    const link = match[1];
    if (/^[a-z][a-z0-9+.-]*:/i.test(link) || link.startsWith('#')) continue;
    const linkPath = link.split('#')[0];
    const target = linkPath.startsWith('/')
      ? path.join(okfRoot, linkPath.slice(1))
      : path.resolve(path.dirname(concept.file), linkPath);
    if (!await exists(target)) add('error', 'LINK-BROKEN', concept.relative, `Link ${link} resolves to a missing target.`);
  }
}

const rootIndex = path.join(okfRoot, 'index.md');
if (!await exists(rootIndex)) add('error', 'INDEX-MISSING', 'index.md', 'Root index is missing.');
else {
  const indexSource = await readFile(rootIndex, 'utf8');
  for (const concept of concepts) {
    if (concept.slug === '_report/validation-report') continue;
    const requiredInIndex = ['anchor', 'catalog', 'report'].includes(concept.data.document_type);
    if (requiredInIndex && !indexSource.includes(`](${concept.slug}.md)`)) add('error', 'INDEX-COVERAGE', 'index.md', `Index does not cover ${concept.slug}.`);
  }
}

const tags = bySlug.get('tags');
if (!tags) add('error', 'CATALOG-TAGS', 'tags.md', 'Tags catalog is missing.');
else {
  const tagSections = new Map();
  const headings = [...tags.body.matchAll(/^### ([^\n]+)$/gm)];
  for (let index = 0; index < headings.length; index++) {
    const start = headings[index].index + headings[index][0].length;
    const end = headings[index + 1]?.index ?? tags.body.length;
    tagSections.set(headings[index][1], tags.body.slice(start, end));
  }
  for (const concept of concepts.filter(item => ['anchor', 'catalog'].includes(item.data.document_type))) {
    for (const tag of new Set(concept.data.tags || [])) {
      const section = tagSections.get(tag) || '';
      if (!section.includes(`](${concept.slug}.md)`)) add('error', 'CATALOG-TAG-MAP', 'tags.md', `Tag ${tag} does not map ${concept.slug}.`);
    }
  }
  if (/\]\(_report\//.test(tags.body)) add('error', 'CATALOG-TAG-REPORT', 'tags.md', 'Tags catalog must not include reports.');
}

if (!bySlug.has('ubiquitous-language')) add('error', 'CATALOG-LANGUAGE', 'ubiquitous-language.md', 'Terminology catalog is missing.');
if (!bySlug.has('architecture/concept-graph')) add('error', 'GRAPH-MISSING', 'architecture/concept-graph.md', 'Concept graph is missing.');

const counts = {
  concepts: concepts.length,
  anchors: concepts.filter(c => c.data.document_type === 'anchor').length,
  catalogs: concepts.filter(c => c.data.document_type === 'catalog').length,
  reports: concepts.filter(c => c.data.document_type === 'report').length,
  errors: findings.filter(f => f.severity === 'error').length,
  warnings: findings.filter(f => f.severity === 'warning').length,
  information: findings.filter(f => f.severity === 'information').length,
};
const result = { okf_root: okfRoot, counts, findings };
if (process.argv.includes('--json')) process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
else {
  process.stdout.write(`Concepts: ${counts.concepts} (anchors ${counts.anchors}, catalogs ${counts.catalogs}, reports ${counts.reports})\nErrors: ${counts.errors}; Warnings: ${counts.warnings}; Information: ${counts.information}\n`);
  for (const finding of findings) process.stdout.write(`${finding.severity.toUpperCase()} ${finding.code} ${finding.file}:${finding.line} ${finding.message}\n`);
}
process.exitCode = counts.errors ? 1 : 0;

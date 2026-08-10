#!/usr/bin/env node
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scripts = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const temporary = mkdtempSync(path.join(tmpdir(), 'review-tools-test-'))
const repository = path.join(temporary, 'repository')
mkdirSync(repository)

function run(command, args, options = {}) {
  return spawnSync(command, args, { cwd: repository, encoding: 'utf8', shell: false, ...options })
}

function git(args) {
  const result = run('git', args)
  assert.equal(result.status, 0, result.stderr)
  return result.stdout.trim()
}

function runTool(name, args, options = {}) {
  return run(process.execPath, [path.join(scripts, name), ...args], options)
}

try {
  git(['init', '--quiet'])
  git(['config', 'user.name', 'Review Tools Test'])
  git(['config', 'user.email', 'review-tools@example.invalid'])
  writeFileSync(path.join(repository, 'committed.txt'), 'base\n')
  writeFileSync(path.join(repository, 'staged.txt'), 'base\n')
  writeFileSync(path.join(repository, 'unstaged.txt'), 'base\n')
  writeFileSync(path.join(repository, 'util.py'), 'VALUE = 1\n')
  writeFileSync(path.join(repository, 'app.py'), 'import util\nprint(util.VALUE)\n')
  git(['add', '.'])
  git(['commit', '--quiet', '-m', 'base'])
  const base = git(['rev-parse', 'HEAD'])
  writeFileSync(path.join(repository, 'committed.txt'), 'committed\n')
  git(['add', 'committed.txt'])
  git(['commit', '--quiet', '-m', 'committed change'])
  writeFileSync(path.join(repository, 'staged.txt'), 'staged\n')
  git(['add', 'staged.txt'])
  writeFileSync(path.join(repository, 'unstaged.txt'), 'unstaged\n')
  writeFileSync(path.join(repository, 'untracked.txt'), 'untracked\n')

  const diffResult = runTool('diff-context.mjs', ['--root', repository, '--base', base, '--context', '1'])
  assert.equal(diffResult.status, 0, diffResult.stderr)
  const diff = JSON.parse(diffResult.stdout)
  assert.match(diff.sections.committed.diff, /committed\.txt/)
  assert.match(diff.sections.staged.diff, /staged\.txt/)
  assert.match(diff.sections.unstaged.diff, /unstaged\.txt/)
  assert.deepEqual(diff.sections.untracked.files, ['untracked.txt'])

  const escapeResult = runTool('diff-context.mjs', ['--root', repository, '--base', base, '--file', '../escape.txt'])
  assert.notEqual(escapeResult.status, 0)
  assert.match(escapeResult.stderr, /inside the repository/)

  const graphResult = runTool('dependency-graph.mjs', ['--root', repository])
  assert.equal(graphResult.status, 0, graphResult.stderr)
  const graph = JSON.parse(graphResult.stdout)
  assert.ok(graph.dependencies.some((edge) => edge.from === 'app' && edge.to === 'util'))

  process.stdout.write('review tools tests passed\n')
} finally {
  rmSync(temporary, { recursive: true, force: true })
}

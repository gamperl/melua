#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import path from 'node:path'

const MAX_BUFFER = 32 * 1024 * 1024

function parseArgs(argv) {
  const options = { root: process.cwd(), base: null, file: null, context: 3 }
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index]
    if (!['--root', '--base', '--file', '--context'].includes(argument)) throw new Error(`unknown argument: ${argument}`)
    if (index + 1 >= argv.length) throw new Error(`missing value for ${argument}`)
    const value = argv[index += 1]
    if (argument === '--root') options.root = value
    if (argument === '--base') options.base = value
    if (argument === '--file') options.file = value
    if (argument === '--context') {
      if (!/^\d+$/.test(value) || Number(value) > 1000) throw new Error('--context must be an integer from 0 to 1000')
      options.context = Number(value)
    }
  }
  return options
}

function runGit(root, args, allowFailure = false) {
  const result = spawnSync('git', ['-C', root, ...args], { encoding: 'utf8', maxBuffer: MAX_BUFFER, shell: false })
  if (result.error) throw new Error(`git failed: ${result.error.message}`)
  if (result.status !== 0 && !allowFailure) throw new Error((result.stderr || `git exited ${result.status}`).trim())
  return result
}

function verifyRevision(root, revision) {
  return runGit(root, ['rev-parse', '--verify', `${revision}^{commit}`], true).status === 0
}

function resolveBase(root, requested) {
  if (requested) {
    if (!verifyRevision(root, requested)) throw new Error(`base is not a commit: ${requested}`)
    return requested
  }
  const upstream = runGit(root, ['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{upstream}'], true)
  if (upstream.status === 0 && upstream.stdout.trim() && verifyRevision(root, upstream.stdout.trim())) return upstream.stdout.trim()
  const remoteHead = runGit(root, ['symbolic-ref', '--quiet', '--short', 'refs/remotes/origin/HEAD'], true)
  if (remoteHead.status === 0 && remoteHead.stdout.trim() && verifyRevision(root, remoteHead.stdout.trim())) return remoteHead.stdout.trim()
  for (const candidate of ['main', 'master']) if (verifyRevision(root, candidate)) return candidate
  throw new Error('unable to resolve a base; pass --base')
}

function containedFile(root, requested) {
  const absolute = path.resolve(root, requested)
  const relative = path.relative(root, absolute)
  if (!relative || relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) throw new Error('--file must name a file inside the repository')
  return relative.split(path.sep).join('/')
}

function parseNameStatus(text) {
  return text.split('\n').filter(Boolean).map((line) => {
    const fields = line.split('\t')
    return { status: fields[0], paths: fields.slice(1) }
  })
}

function diffSection(root, comparison, context, pathspec) {
  const common = [`--unified=${context}`, '--no-ext-diff', '--no-color']
  const diffArgs = ['diff', ...common, ...comparison]
  const namesArgs = ['diff', '--name-status', ...comparison]
  if (pathspec) {
    diffArgs.push('--', pathspec)
    namesArgs.push('--', pathspec)
  }
  return {
    files: parseNameStatus(runGit(root, namesArgs).stdout),
    diff: runGit(root, diffArgs).stdout
  }
}

function main() {
  const options = parseArgs(process.argv.slice(2))
  const requestedRoot = realpathSync(path.resolve(options.root))
  const repositoryRoot = realpathSync(runGit(requestedRoot, ['rev-parse', '--show-toplevel']).stdout.trim())
  const base = resolveBase(repositoryRoot, options.base)
  const head = runGit(repositoryRoot, ['rev-parse', '--verify', 'HEAD']).stdout.trim()
  const mergeBase = runGit(repositoryRoot, ['merge-base', base, 'HEAD']).stdout.trim()
  const file = options.file === null ? null : containedFile(repositoryRoot, options.file)
  const pathspec = file === null ? null : `:(literal)${file}`
  const untrackedArgs = ['ls-files', '--others', '--exclude-standard']
  if (pathspec) untrackedArgs.push('--', pathspec)
  const untracked = runGit(repositoryRoot, untrackedArgs).stdout.split('\n').filter(Boolean)
  process.stdout.write(`${JSON.stringify({
    root: repositoryRoot,
    base,
    head,
    mergeBase,
    file,
    context: options.context,
    sections: {
      committed: diffSection(repositoryRoot, [mergeBase, 'HEAD'], options.context, pathspec),
      staged: diffSection(repositoryRoot, ['--cached'], options.context, pathspec),
      unstaged: diffSection(repositoryRoot, [], options.context, pathspec),
      untracked: { files: untracked }
    },
    limitations: [
      'Untracked file contents are not emitted; only repository-relative paths are listed.',
      'Diffs are textual Git patches and do not provide semantic or symbol-level analysis.',
      'Submodule contents are not traversed.'
    ]
  }, null, 2)}\n`)
}

try {
  main()
} catch (error) {
  process.stderr.write(`${JSON.stringify({ error: error.message })}\n`)
  process.exitCode = 1
}

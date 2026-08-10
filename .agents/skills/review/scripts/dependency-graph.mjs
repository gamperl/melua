#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { lstatSync, readdirSync, realpathSync } from 'node:fs'
import path from 'node:path'

const MAX_FILE_SIZE = 1024 * 1024
const MAX_BUFFER = 32 * 1024 * 1024
const JAVASCRIPT_EXTENSIONS = new Set(['.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx', '.mts', '.cts'])
const EXCLUDED_DIRECTORIES = new Set(['.git', 'node_modules', '.venv', 'venv', '__pycache__'])
const PYTHON_PROGRAM = `import ast,json,sys
items=json.load(sys.stdin)
out=[]
for item in items:
 try:
  with open(item["absolute"],"r",encoding="utf-8") as handle:
   tree=ast.parse(handle.read(),filename=item["relative"])
  imports=[]
  for node in ast.walk(tree):
   if isinstance(node,ast.Import):
    imports.append({"kind":"import","module":None,"level":0,"names":[alias.name for alias in node.names],"line":node.lineno})
   elif isinstance(node,ast.ImportFrom):
    imports.append({"kind":"from","module":node.module,"level":node.level,"names":[alias.name for alias in node.names],"line":node.lineno})
  out.append({"relative":item["relative"],"imports":imports})
 except (OSError,UnicodeError,SyntaxError) as error:
  out.append({"relative":item["relative"],"error":type(error).__name__+": "+str(error)})
json.dump(out,sys.stdout)`

function parseArgs(argv) {
  const options = { root: process.cwd(), file: null }
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index]
    if (!['--root', '--file'].includes(argument)) throw new Error(`unknown argument: ${argument}`)
    if (index + 1 >= argv.length) throw new Error(`missing value for ${argument}`)
    const value = argv[index += 1]
    if (argument === '--root') options.root = value
    if (argument === '--file') options.file = value
  }
  return options
}

function containedPath(root, requested) {
  const absolute = path.resolve(root, requested)
  const relative = path.relative(root, absolute)
  if (!relative || relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) throw new Error('--file must name a file inside the repository')
  return { absolute, relative: relative.split(path.sep).join('/') }
}

function collectFiles(root, requestedFile, limitations) {
  const files = []
  const unsupported = []
  const excluded = new Set()
  function inspect(absolute, relative) {
    let stat
    try {
      stat = lstatSync(absolute)
    } catch (error) {
      limitations.push(`Skipped ${relative || '.'}: ${error.message}`)
      return
    }
    if (stat.isSymbolicLink()) {
      limitations.push(`Skipped symlink: ${relative}`)
      return
    }
    if (stat.isDirectory()) {
      if (relative && EXCLUDED_DIRECTORIES.has(path.basename(relative))) {
        excluded.add(relative)
        return
      }
      let entries
      try {
        entries = readdirSync(absolute).sort()
      } catch (error) {
        limitations.push(`Skipped directory ${relative || '.'}: ${error.message}`)
        return
      }
      for (const entry of entries) inspect(path.join(absolute, entry), relative ? `${relative}/${entry}` : entry)
      return
    }
    if (!stat.isFile()) {
      limitations.push(`Skipped non-regular file: ${relative}`)
      return
    }
    const extension = path.extname(relative).toLowerCase()
    if (stat.size > MAX_FILE_SIZE) {
      if (extension === '.py' || JAVASCRIPT_EXTENSIONS.has(extension)) limitations.push(`Skipped file larger than ${MAX_FILE_SIZE} bytes: ${relative}`)
      return
    }
    if (extension === '.py') files.push({ absolute, relative, size: stat.size })
    if (JAVASCRIPT_EXTENSIONS.has(extension)) unsupported.push({ path: relative, language: 'JavaScript/TypeScript', reason: 'No syntax-aware parser is available without adding a dependency.' })
  }
  if (requestedFile) inspect(requestedFile.absolute, requestedFile.relative)
  else inspect(root, '')
  if (excluded.size) limitations.push(`Excluded dependency or metadata directories: ${[...excluded].join(', ')}`)
  return { files, unsupported }
}

function moduleName(relative) {
  const withoutExtension = relative.slice(0, -3).split('/').join('.')
  if (withoutExtension === '__init__') return '<root>'
  if (withoutExtension.endsWith('.__init__')) return withoutExtension.slice(0, -9)
  return withoutExtension
}

function chooseTarget(candidate, known) {
  let current = candidate
  while (current) {
    if (known.has(current)) return current
    const boundary = current.lastIndexOf('.')
    if (boundary < 0) return null
    current = current.slice(0, boundary)
  }
  return null
}

function resolveImport(source, entry, known) {
  const targets = []
  if (entry.kind === 'import') {
    for (const name of entry.names) {
      const target = chooseTarget(name, known)
      if (target) targets.push({ target, imported: name })
    }
    return targets
  }
  let base = entry.module || ''
  if (entry.level > 0) {
    const sourceParts = source.isPackage ? source.name.split('.') : source.name.split('.').slice(0, -1)
    const keep = Math.max(0, sourceParts.length - (entry.level - 1))
    base = [...sourceParts.slice(0, keep), ...(entry.module ? entry.module.split('.') : [])].filter(Boolean).join('.')
  }
  for (const name of entry.names) {
    const child = [base, name].filter(Boolean).join('.')
    const target = chooseTarget(child, known) || chooseTarget(base, known)
    if (target) targets.push({ target, imported: child || name })
  }
  return targets
}

function main() {
  const options = parseArgs(process.argv.slice(2))
  const root = realpathSync(path.resolve(options.root))
  const requestedFile = options.file === null ? null : containedPath(root, options.file)
  const limitations = [
    'Only Python imports are parsed into edges; JavaScript and TypeScript are reported as unsupported.',
    'The graph models static import statements, not dynamic imports, runtime path mutation, or conditional reachability.',
    `Files larger than ${MAX_FILE_SIZE} bytes, symlinks, and non-regular files are skipped.`
  ]
  const discovered = collectFiles(root, null, limitations)
  const selected = requestedFile === null ? discovered.files : collectFiles(root, requestedFile, limitations).files
  const known = new Map(discovered.files.map((file) => [moduleName(file.relative), file]))
  const modules = selected.map((file) => ({ name: moduleName(file.relative), path: file.relative, isPackage: path.basename(file.relative) === '__init__.py' }))
  const unsupported = requestedFile === null ? discovered.unsupported : collectFiles(root, requestedFile, []).unsupported
  let parsed = []
  if (selected.length) {
    const python = spawnSync('python3', ['-c', PYTHON_PROGRAM], {
      input: JSON.stringify(selected.map(({ absolute, relative }) => ({ absolute, relative }))),
      encoding: 'utf8',
      maxBuffer: MAX_BUFFER,
      shell: false
    })
    if (python.error || python.status !== 0) {
      const reason = python.error ? python.error.message : (python.stderr || `python3 exited ${python.status}`).trim()
      for (const file of selected) unsupported.push({ path: file.relative, language: 'Python', reason: `Python AST unavailable: ${reason}` })
      limitations.push(`Python AST extraction unavailable: ${reason}`)
    } else parsed = JSON.parse(python.stdout)
  }
  const sourceByPath = new Map(modules.map((module) => [module.path, module]))
  const dependencies = []
  for (const result of parsed) {
    if (result.error) {
      unsupported.push({ path: result.relative, language: 'Python', reason: result.error })
      continue
    }
    const source = sourceByPath.get(result.relative)
    for (const entry of result.imports) {
      for (const resolved of resolveImport(source, entry, known)) {
        dependencies.push({ from: source.name, to: resolved.target, import: resolved.imported, line: entry.line })
      }
    }
  }
  dependencies.sort((left, right) => left.from.localeCompare(right.from) || left.to.localeCompare(right.to) || left.line - right.line)
  const dependents = {}
  for (const edge of dependencies) {
    if (!dependents[edge.to]) dependents[edge.to] = []
    if (!dependents[edge.to].includes(edge.from)) dependents[edge.to].push(edge.from)
  }
  process.stdout.write(`${JSON.stringify({
    root,
    file: requestedFile?.relative || null,
    modules: modules.map(({ isPackage, ...module }) => module),
    dependencies,
    dependents,
    unsupported,
    limitations
  }, null, 2)}\n`)
}

try {
  main()
} catch (error) {
  process.stderr.write(`${JSON.stringify({ error: error.message })}\n`)
  process.exitCode = 1
}

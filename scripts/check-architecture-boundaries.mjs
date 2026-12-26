import { readdir, readFile } from 'node:fs/promises'
import process from 'node:process'
import { extname, dirname, resolve, relative, sep } from 'node:path'
import ts from 'typescript'

const sourceRoot = resolve('src')
const violations = []
const extensions = new Set(['.ts', '.tsx'])

async function collect(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const path = resolve(directory, entry.name)
      if (entry.isDirectory()) return collect(path)
      return extensions.has(extname(path)) ? [path] : []
    }),
  )
  return nested.flat()
}

function normalized(path) {
  return relative(sourceRoot, path).split(sep).join('/')
}

for (const file of await collect(sourceRoot)) {
  const filePath = normalized(file)
  const source = ts.createSourceFile(
    file,
    await readFile(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  )
  const inspectModule = (moduleName, line) => {
    if (!moduleName) return
    const resolved = moduleName.startsWith('.')
      ? resolve(dirname(file), moduleName)
      : null
    const target = resolved ? normalized(resolved) : moduleName

    if (moduleName === '@supabase/supabase-js' && filePath !== 'lib/supabase.ts') {
      violations.push(`${filePath}:${line}: Supabase client construction belongs only in src/lib/supabase.ts.`)
    }
    if ((target === 'lib/supabase' || target === 'lib/supabase.ts') && filePath !== 'lib/api.ts') {
      violations.push(`${filePath}:${line}: Import the typed API layer; do not access the Supabase client directly.`)
    }
    if (
      (filePath.startsWith('screens/') || filePath.startsWith('components/')) &&
      (target === 'lib/supabase' || target === 'lib/supabase.ts')
    ) {
      violations.push(`${filePath}:${line}: UI modules cannot bypass src/lib/api.ts.`)
    }
    if (filePath.startsWith('components/') && (target === 'lib/api' || target === 'lib/api.ts')) {
      violations.push(`${filePath}:${line}: Presentational components cannot own data access; load data in screens.`)
    }
    if (filePath.startsWith('lib/') && (target.startsWith('screens/') || target.startsWith('components/'))) {
      violations.push(`${filePath}:${line}: Data-layer modules cannot depend on UI modules.`)
    }
  }

  function visit(node) {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      inspectModule(
        node.moduleSpecifier.text,
        source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
      )
    }
    if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments[0] &&
      ts.isStringLiteral(node.arguments[0])
    ) {
      inspectModule(
        node.arguments[0].text,
        source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
      )
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
}

if (violations.length) {
  process.stderr.write(`Architecture boundary checks failed:\\n- ${violations.join('\\n- ')}\\n`)
  process.exitCode = 1
} else {
  process.stdout.write('Architecture boundary checks passed.\\n')
}

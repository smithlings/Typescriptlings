Hints for this exercise, from far to near. Take one at a time.

## Same trouble as before

Comments, strings, statements over several lines and `await import(...)`:
a line-by-line pattern gets each of them wrong. The parse-casts exercise
earlier in this chapter met the same problem.

## The nodes you need

Parse each file with the TypeScript API. An import statement, an
`export ... from` and a dynamic `import()` call each have their own node,
and "typescript/ast/is" has `isImportDeclaration`, `isExportDeclaration`
and `isCallExpression` to recognise them.

## Type-only

An `export type {}` has `isTypeOnly`. For `import type`, the import
clause's `phaseModifier` is `SyntaxKind.TypeKeyword`. A dynamic import's
call has an `expression` of kind `SyntaxKind.ImportKeyword`.

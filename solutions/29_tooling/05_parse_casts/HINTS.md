Hints for this exercise, from far to near. Take one at a time.

## Text is the wrong level

A regex sees characters. It cannot tell a comment or a string from code,
and a cast spread over three lines is three unrelated lines to it. The
compiler already knows which `JSON.parse` is a call and which is prose.

## The compiler is a library

TypeScript 7 ships an API next to `tsc`: `new API()` from "typescript/sync"
starts the compiler, `api.createSourceFile(name, text).sourceFile` parses a
file, and every node has `kind` (compare with `SyntaxKind` from
"typescript/ast") and `forEachChild(visit)`. Call `api.close()` at the end.

## From the call outwards

Find each `JSON.parse` call, then look at its parents: skip parentheses,
and if you meet an `as` expression or an `<T>x` assertion whose type is not
`unknown`, report the call. `getStart(source)` and
`source.getLineAndCharacterOfPosition` give its line (0-based).

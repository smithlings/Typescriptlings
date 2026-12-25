Hints for this exercise, from far to near. Take one at a time.

## Text is the wrong level

A regex sees characters. It cannot tell a comment or a string from code,
and a cast spread over three lines is three unrelated lines to it. The
compiler already knows which `JSON.parse` is a call and which is prose.

## The compiler is a library

TypeScript 7 ships an API next to `tsc`: `new API()` from "typescript/sync"
starts the compiler, and `api.createSourceFile(name, text).sourceFile` turns
a file into a tree of nodes, one for each statement, expression and name.
Every node has a `parent`, a `kind` (compare with `SyntaxKind` from
"typescript/ast") and `forEachChild(visit)`. Call `api.close()` at the end.

## From the call outwards

Find each `JSON.parse` call, then look at its parents: skip parentheses,
and if you meet an `as` expression or an `<T>x` assertion whose type is not
`unknown`, report the call. `getStart(source)` and
`source.getLineAndCharacterOfPosition` give its line (0-based).

"typescript/ast/is" has a test for each kind, and after it the compiler knows
the fields of the node. `isCallExpression`: the `expression` of the call is
what stands before the brackets. For `JSON.parse` that is a node for
`isPropertyAccessExpression`, with an `expression` and a `name`, and
`getText()` gives the text of each. For the parents there are
`isParenthesizedExpression`, `isAsExpression` and `isTypeAssertion`. The last
two have a `type`, and the kind of `unknown` is `SyntaxKind.UnknownKeyword`.

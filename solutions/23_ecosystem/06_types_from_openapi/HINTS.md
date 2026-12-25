Hints for this exercise, from far to near. Take one at a time.

## Stage 1: a function that answers with text

`typeOf` returns the code of a type, so print a few results and read them as TypeScript. The word
"integer" is a type in JSON Schema only. Look for an `enum` first, because it can stand next to a
`type`.

## Stage 1: small types inside bigger ones

For the items of an array and for each field of an object, `typeOf` can call itself and put the
result into its own text. Read `"a" | "b"[]` closely: the `[]` belongs only to the last part, so an
item needs parentheses. `JSON.stringify` writes a text with its quotes, which fits for the values of
an enum and for names such as "minutes-needed". A field that is not in `required` gets a `?` before
the colon, and `required` itself can be missing. What is left at the end of the function throws.

## Stage 2: an entry for each method

`Object.entries(document.paths)` gives you each path with its methods, and `Object.entries` of those
gives each method with its description. Do not stop at the first method of a path: `flatMap` joins
the lists.

## Stage 2: one line of the interface

A line is the name in quotes, `${method} ${path}`, and then a body and an answer. The answer is
`typeOf` of `responses["200"].content["application/json"].schema`. The body is found in the same way
under `requestBody`, and where there is none, write the word undefined. Put the lines between
`export interface Api {` and `}`.

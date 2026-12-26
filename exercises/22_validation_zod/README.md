# Validation with zod

The same job as chapter 21, with the other validator you will meet in most
TypeScript codebases. Where to validate, and when to throw, does not change
with the library: parse at the boundary, return errors for the client's
mistakes, throw for the operator's.

## arktype, zod and TypeBox side by side

As of arktype 3.0, zod 4.6 and TypeBox 1.4, the versions this repo installs:

|                           | arktype                                                                       | zod                                                                              | TypeBox                                                                                                      |
| ------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| A definition              | `type({ email: "string.email", "age?": "number.integer >= 0" })`              | `z.object({ email: z.email(), age: z.int().nonnegative().optional() })`          | `Type.Object({ email: Type.String({ format: "email" }), age: Type.Optional(Type.Integer({ minimum: 0 })) })` |
| Written as                | TypeScript syntax in strings and objects                                      | chained method calls                                                             | function calls that return a JSON Schema                                                                     |
| The inferred type         | `typeof User.infer`                                                           | `z.infer<typeof User>`                                                           | `Type.Static<typeof User>`                                                                                   |
| Check without throwing    | `User(data)`: the data, or `ArkErrors`, checked with `instanceof type.errors` | `User.safeParse(data)`: `{ success: true, data }` or `{ success: false, error }` | `Schema.Compile(User)`, then `.Check(data)`: true or false                                                   |
| Check and throw           | `User.assert(data)` throws `TraversalError`                                   | `User.parse(data)` throws `ZodError`                                             | `.Parse(data)` throws a `ParseError`, which is no `Error`: it has no message and no stack                    |
| Each error                | `out.issues`: `path`, `code`, `message` ("must be an email address")          | `error.issues`: `path`, `code`, `message`                                        | `.Errors(data)` gives `[ok, errors]`; each has `instancePath` ("/email"), `keyword`, `message`               |
| All errors as text        | `out.summary`                                                                 | `z.prettifyError(error)`                                                         | none, join the messages yourself                                                                             |
| Keys not in the schema    | kept, unless the object says `"+": "delete"` or `"reject"`                    | removed by `z.object`; `z.strictObject` rejects them                             | kept; `{ additionalProperties: false }` as second argument rejects them                                      |
| A rule across fields      | `.narrow((v, ctx) => ... \|\| ctx.reject({ message, relativePath }))`         | `.refine((v) => ..., { message, path })`                                         | `Type.Refine(schema, (v) => ..., () => message)`, which the printed schema does not show                     |
| Strings to numbers        | `type("string.integer.parse")`                                                | `z.coerce.number()`                                                              | `Value.Convert(schema, data)` from "typebox/value", before the check                                         |
| Standard Schema           | yes                                                                           | yes                                                                              | no                                                                                                           |
| Optional, given undefined | refused                                                                       | allowed                                                                          | allowed                                                                                                      |
| A misspelled check        | throws when the schema is made: "Did you mean ...?"                           | does not exist, so it throws when the schema is made                             | an unknown `format` or keyword is ignored without a word                                                     |
| As JSON Schema            | `User.toJsonSchema()`, throws for a `.narrow` or a parse step                 | `z.toJSONSchema(User)`, leaves a `.refine` out, throws for a `.transform`        | the schema is one: `JSON.stringify(User)`                                                                    |

arktype and zod implement [Standard Schema](https://standardschema.dev), so
libraries that accept one (Hono, tRPC, form libraries) take either. Pick one
per codebase. This repo prefers arktype for new code; zod is here because you
will read and maintain a lot of it. TypeBox comes in chapter 23, where a schema
has to leave the program: in a document, or for a program in another language.
The other two can produce JSON Schema as well, so an API document alone is no
reason to change.

`z.coerce` runs JavaScript's own conversion before checking, and inherits
its surprises: `z.coerce.number()` turns `""` into `0`. Exercise 03 asks
you to predict another one before you run it.

## Predict, triage and recall

Exercises 03, 07, 08 and 10 have a `PREDICT.md`: write your answers under its
questions before the runner will test them. Exercise 08 is a puzzle: one
sentence says what must hold, and the design is yours. Exercise 09 has a
`TRIAGE.md` with short pieces of code: say of each whether it is fine, broken,
or depends on something you cannot see. Exercise 10 grows in three stages.
Exercise 11 is a judging exercise: after it passes, the runner shows two
designs and asks which you would rather change. The last exercise,
`12_recall_payment_events`, brings back an idea from an earlier chapter
without saying which; its `PREDICT.md` asks you to name it first.

Reference: [zod.dev](https://zod.dev).

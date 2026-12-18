# Validation with zod

The same job as chapter 21, with the other validator you will meet in most
TypeScript codebases. Where to validate, and when to throw, does not change
with the library: parse at the boundary, return errors for the client's
mistakes, throw for the operator's.

## arktype and zod side by side

As of arktype 3.0 and zod 4.6, the versions this repo installs:

|                        | arktype                                                                       | zod                                                                              |
| ---------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| A definition           | `type({ email: "string.email", "age?": "number.integer >= 0" })`              | `z.object({ email: z.email(), age: z.int().nonnegative().optional() })`          |
| Written as             | TypeScript syntax in strings and objects                                      | chained method calls                                                             |
| The inferred type      | `typeof User.infer`                                                           | `z.infer<typeof User>`                                                           |
| Check without throwing | `User(data)`: the data, or `ArkErrors`, checked with `instanceof type.errors` | `User.safeParse(data)`: `{ success: true, data }` or `{ success: false, error }` |
| Check and throw        | `User.assert(data)` throws `TraversalError`                                   | `User.parse(data)` throws `ZodError`                                             |
| Each error             | `out.issues`: `path`, `code`, `message` ("must be an email address")          | `error.issues`: `path`, `code`, `message`                                        |
| All errors as text     | `out.summary`                                                                 | `z.prettifyError(error)`                                                         |
| Keys not in the schema | kept, unless the object says `"+": "delete"` or `"reject"`                    | removed by `z.object`; `z.strictObject` rejects them                             |
| A rule across fields   | `.narrow((v, ctx) => ... \|\| ctx.reject({ message, relativePath }))`         | `.refine((v) => ..., { message, path })`                                         |
| Strings to numbers     | `type("string.integer.parse")`                                                | `z.coerce.number()`                                                              |
| Standard Schema        | yes                                                                           | yes                                                                              |

Both implement [Standard Schema](https://standardschema.dev), so libraries
that accept one (Hono, tRPC, form libraries) take either. Pick one per
codebase. This repo prefers arktype for new code; zod is here because you
will read and maintain a lot of it.

`z.coerce` runs JavaScript's own conversion before checking, and inherits
its surprises: `z.coerce.number()` turns `""` into `0`. Exercise 03 asks
you to predict another one before you run it.

## Predict and recall

Exercise 03 has a `PREDICT.md`: write your answers under its questions
before the runner will test it. The last exercise, `07_recall_payment_events`, brings
back an idea from an earlier chapter without saying which; its
`PREDICT.md` asks you to name it first.

Reference: [zod.dev](https://zod.dev).

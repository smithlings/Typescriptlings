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

Two zod traps the exercises cover: `z.coerce.boolean()` turns the string
`"false"` into `true` (use `z.stringbool()`), and `z.coerce.number()` turns
`""` into `0`.

Reference: [zod.dev](https://zod.dev).

# Errors: which layer does what

Writing `try`/`catch` is the easy part. The skill is deciding, at each layer,
which of four things to do with an error:

| Choice                  | When                                                                  | Example                                                  |
| ----------------------- | --------------------------------------------------------------------- | -------------------------------------------------------- |
| Let it pass             | You cannot do anything useful here. Most errors go this way.          | no `try` at all                                          |
| Add context and rethrow | The caller will need to know what you were doing.                     | `throw new Error(`load config ${path}`, { cause: err })` |
| Handle it               | You can recover: a default, a retry, a different answer.              | `if (err instanceof NotFoundError) return defaultTheme;` |
| Translate and report    | You are at the edge: an HTTP handler, a CLI's `main`, a queue worker. | map to a 404, log once, exit 1                           |

In a typical service that sorts into layers. The status code in the table is the
number in an HTTP answer that says how it went, such as 404 for "not there":

| Layer                              | Its job with errors                                                                                                                                                       |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Repository (database, HTTP client) | Throw. Turn driver errors into your own `NotFoundError` or `ConflictError` where callers branch on them.                                                                  |
| Service (business rules)           | Throw domain errors for broken rules. Return a result union for failures the caller is expected to handle, such as validation. Do not log, do not catch to return `null`. |
| Handler or controller              | Translate: domain error to status code, unknown error to 500.                                                                                                             |
| One error middleware, or `main`    | Log once, with the cause chain.                                                                                                                                           |

The rules the exercises drill:

1. Never swallow an error. A `catch` that returns `null` makes "the
   database is down" look like "no such user".
2. Handle an error once. A service that logs and rethrows makes every layer
   above log it again, and the logs show one failure three times.
3. The `catch` variable is `unknown`. Anything can be thrown, including a
   string. Narrow it before reading `.message`.
4. Add context with `{ cause }`, not by pasting the old message into a new
   string. The stack and the original type survive.
5. Throw for bugs and for failures nobody nearby can handle. Return a value
   (`{ ok: false, reason }`) for failures that are part of normal use, such
   as a form field that does not validate.
6. Branch on the error's class or a `code` field, never on its message text.
7. Clean up in `finally`, or with `using`, so a thrown error does not leak
   the resource.

At the end of the chapter, `11_first_own_program` has no code for you to repair. You make a small program in a folder of
your own, and its `BRIEF.md` goes with you step by step. It is the bottom row of the second table: a `main` that tells a person, and the
terminal, what went wrong.

Further reading: [Node.js best practices, section 2](https://github.com/goldbergyoni/nodebestpractices#2-error-handling-practices)
and [Parse, don't validate](https://lexi-lambda.github.io/blog/2019/11/05/parse-don-t-validate/).

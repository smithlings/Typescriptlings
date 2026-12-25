# Validation with arktype

Chapter 08 checked JSON by hand: `typeof`, `in`, a cast, one field at a time.
It works, and it is a lot of code that has to agree with a type declared
somewhere else. A validator turns that into one definition: a schema that
checks the data at runtime and gives you the TypeScript type for free.

## Parse, don't validate

A function that checks data and returns `true` leaves the caller holding the
same untyped value, so the next function checks it again, or does not. A
parser checks once and returns a typed value. From then on the type says the
data is good, and nobody has to check again. Alexis King's
[Parse, don't validate](https://lexi-lambda.github.io/blog/2019/11/05/parse-don-t-validate/)
is the long version.

## Where validation belongs

At the boundary, where data enters the program:

| Boundary                                          | Example                                                  |
| ------------------------------------------------- | -------------------------------------------------------- |
| HTTP request                                      | body, query string, route params, headers                |
| Environment                                       | `process.env`, read once at startup                      |
| Files                                             | config, CSV imports, uploaded JSON                       |
| Other services                                    | a third-party API's response, a webhook, a queue message |
| Your own storage, when its shape can lag the code | rows written by an older version                         |

Not inside the service layer again. Once a handler has parsed the body into
a typed value, the service takes that type and trusts it.

Whether a failure throws depends on who can fix it, as in chapter 10:

- A bad request body is the client's mistake and part of normal use. Return
  the errors as a value and answer 400.
- A bad environment variable or config file is the operator's mistake, at
  startup. Throwing is right: the service should refuse to start.

## arktype in one screen

```ts
import { type } from "arktype";

const User = type({
	name: "string > 0",
	email: "string.email",
	"age?": "number.integer >= 0",
});
type User = typeof User.infer;

const out = User(data);
if (out instanceof type.errors) console.log(out.summary);
else out.name; // typed
```

- Definitions are TypeScript's own syntax, written as strings and objects.
- Calling a type returns the data or an `ArkErrors`; it does not throw.
  `.assert(data)` throws a `TraversalError` instead.
- Undeclared keys are kept by default. `"+": "reject"` or `"+": "delete"`
  changes that per object.

The full reference ships with the package, in
`node_modules/arktype/skills/arktype/SKILL.md`, and online at
[arktype.io](https://arktype.io).

## Predict and recall

Exercise 03 has a `PREDICT.md`: write your answers under its questions before
the runner will test it. Exercise 07 has no code to fix: its `FIRST.md`
describes a symptom, and you choose which check to run. The last two
exercises, `08_recall_invoice_cache` and `09_recall_receipt_emails`, each
bring back an idea from an earlier chapter without saying which; their
`PREDICT.md` asks you to name it first.

# Architecture: where things go

The earlier chapters teach what the language does. This one is about where
code goes. Each exercise is a few files of a small service (handler, service,
repository, config) that work but have one thing in the wrong layer. The goal
is to spot that from the code alone, without the test.

The layering is the one most TypeScript services use: the logic lives in
services, and the transports (HTTP handlers, CLI commands, queue workers)
only translate between the outside world and the service. Chapter 10's
README has the table of what each layer does with an error. A "smell" is a
sign in the code that something may be in the wrong place.

| Smell                                                                      | What to ask                                                 | Usual fix                                                                              |
| -------------------------------------------------------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| A service parameter typed `unknown`, `any` or `Record<string, unknown>`    | Where did this data come from, and who checked it?          | Parse once in the handler; the service takes the parsed type. (01)                     |
| `process.env` read outside startup                                         | What happens when the variable is missing at 3am?           | Parse the environment into a frozen config at startup and pass it in. (02)             |
| `Date.now()` or `new Date()` inside a rule                                 | How would a test check the day the trial ends?              | Take `now: () => number`, defaulting to `Date.now`. (03)                               |
| A module-level `const db = ...` or `export const mailer = ...`             | How would a test use a fake? Does state leak between tests? | Construct it in `main` and pass it to the constructor. (04)                            |
| One function that reads, decides and writes                                | Can the decision be tested without fakes?                   | Pull out a pure `decide` and keep the I/O in a thin shell. (05)                        |
| A driver's error code checked outside the repository                       | Who else has to know which database this is?                | Translate driver errors in the repository; map them to status codes in one place. (06) |
| A retry inside a client that is called from a retry                        | How many requests does one failure make?                    | Retry in one layer: the one that knows the work can safely be done twice. (07)         |
| `node:fs`, `process.env` or `Buffer` in a module that a web page needs too | What is missing in the place where it runs next?            | Give it the values; use what all places have. Keep Node at the edge. (16)              |
| `catch` that returns `null` or a default status                            | Does an outage now look like a normal answer?               | Catch only what you can handle; let the rest reach the edge. (10, 10_errors)           |

The compiler can watch over the row about Node. Code that all places share gets a folder with a tsconfig of its
own, with `"types": []` and `"lib": ["esnext", "dom"]`. There, `node:fs`, `process` and `Buffer` are
errors. (The types of the browser are allowed then, so `document` would pass.)

None of these are rules to apply everywhere. A 40-line script does not need
a repository layer. They are the questions to ask when code becomes hard to
test or a bug report makes no sense.

Further reading: [Node.js best practices, section 1](https://github.com/goldbergyoni/nodebestpractices#1-project-architecture-practices)
on structuring by component and layer, and
[Parse, don't validate](https://lexi-lambda.github.io/blog/2019/11/05/parse-don-t-validate/).

## Judging exercises

Every row of the table above is a structure with a cost, and the cost is
only worth paying when a change is coming that the structure makes cheap.
Exercises 08 and 09 are judging exercises. Each has a small bug to fix like
any other exercise; once it passes, the runner shows two versions of the
same module, A and B, that both pass your tests. `CHOOSE.md` names a
change that is coming and asks which version you would rather make it in,
and why. There is no score. After you answer, the runner shows the change
made to both and how each coped.

Ask two questions of each design: what is the next change likely to be,
and does this design already have a place there where one part can be
exchanged and the rest stays as it is? A layer, an interface or
an injected function pays off when the next change goes through it, and is
an extra hop to edit when it does not. In one of the two exercises the
plainer design copes better; in the other the structured one does.

Exercise 15 is a judging exercise too. There you write the store that the
tests use, and then compare two ways to do that.

## Predict, triage and recall

Exercises 07, 12, 13 and 16 have a `PREDICT.md`: write your answers under its questions
before the runner will test them. Exercise 11 has a `TRIAGE.md` with short
pieces of code: say of each whether it is fine, broken, or depends on
something you cannot see. Exercise 12 starts from a ticket: read what people
collected in `evidence.md`, find the cause, then repair it. Exercise 13 is a
puzzle: one sentence says what must hold, and the design is yours. Exercise 14 is a
change by a colleague that you review. The last exercise, `17_recall_report_cache`, brings back an idea from an earlier chapter
without saying which; its `PREDICT.md` asks you to name it first.

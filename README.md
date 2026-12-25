# typescriptlings

Small broken TypeScript programs that you fix one at a time, for people who
build for the web. Each one is about one idea and is checked by the type
checker and `node --test`. The early chapters go through the basics of the
language, and the later ones give a first look at a few things around it,
such as async code, HTTP, databases and validation. Some exercises let you
practise judgement, on small cases that were prepared for it.

There are 395 exercises in 33 chapters, and nobody has to do all of them.

## What you can do with it

After chapter 03 you have practised, on small programs:

- turning what somebody typed into a whole number or a price, and refusing the rest;
- handling a value that may be missing, and a 0 that is not missing;
- letting the compiler tell you when a case was forgotten;
- going through lists with their positions, and stopping at the right place.

**A shorter route.** These seven chapters are 64 exercises: `01_basics`, `02_narrowing`, `03_loops`,
`05_arrays`, `08_json`, `12_promises` and `17_http_client`. `watch` goes through all chapters in order,
so begin the others with `run`, such as `npm run run -- 05_arrays/01`. They use a few things from the
chapters between them. The [table](#chapters) says where to look. This route is our suggestion,
and nobody has tried it yet.

**What is not in it:** code for the page itself. There is no `document.querySelector`, nothing
that answers a click in the browser, and no framework. The course is about what happens between input and output, and it runs in Node.
More of this is under [Not included](#not-included).

## Before you start

You have written small programs in some language, and you have seen
JavaScript's `const`, `===`, `&&`, `||`, `? :`, objects, arrays and arrow
functions such as `(n) => n + 1`. If not, read the first chapters of MDN's
[JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide).
You do not need to know any TypeScript.

## Requirements

[Getting started](guides/getting-started.md) has every step, from installing Node to the first
solved exercise, for Linux, macOS and Windows. It also says what each tool is for. In short, you need:

- git.
- Node 26 or later. It runs the `.ts` files directly by stripping the types, so
  there is no build step, and it brings npm. On an older Node, `npm install` stops with
  `Unsupported engine`.
- About 600 MB of disk space, and the internet for the installation. `npm install` puts the type
  checker and the libraries of later chapters into this folder; nothing is
  installed globally.

You do not need Bun or a browser.

## Usage

```
git clone https://github.com/smithlings/typescriptlings && cd typescriptlings
npm install
npm run watch
```

`watch` opens the first unfinished exercise and re-checks it every time you
save. Open the file it names and read the comment at the top. In the first
chapters it has a short TODO list; later, `Done when:` says what the code has
to do. The tests are in the file next to it that ends in `.test.ts`. When the
code type-checks and its tests pass, delete the `// I AM NOT DONE` line and
`watch` moves on.

To look at a value while you work, put a `console.log(value)` into your code. The runner
shows what it prints whenever a test fails.

`npm run list` shows what is done and what is open. It tests only the exercises
without the `I AM NOT DONE` line, because the others are not done.
`npm run run -- 03_loops/02_entries` checks one exercise, `npm run hint -- 03_loops/02_entries` shows one more hint each
time, and `npm run verify` checks them all. A part of the name is enough when
only one exercise has it. The answers are in `solutions/`, with the same
paths. Look there after you have a passing answer, to compare yours with
ours.

Some exercises ask more of you than a passing test:

- With a `PREDICT.md`, nothing runs until you answer its questions and
  write `yes` under the last one. The runner keeps your first answers and,
  once you pass, shows ours next to them.
- A recall exercise brings back an idea from an earlier chapter without
  saying which. Chapters 08 to 29 end with one or two of them. After the
  pass the runner tells you.
- A judging exercise has a `CHOOSE.md`. Once your tests pass, the runner
  shows two working designs and asks which you would rather change for a
  coming requirement. Then it shows the change and how each design coped.
  There is no right answer and no score.
- A staged exercise adds tests one stage at a time, and the runner prints
  what each stage cost you next to what it cost our solution.
- Triage, review and first-move exercises have no code to fix. In a
  `TRIAGE.md` you say of each snippet whether it is fine, broken, or depends
  on something, and how sure you are. In a `REVIEW.md` you comment on a pull
  request, and false alarms count as well as finds. In a `FIRST.md` you get a
  symptom and choose which check to run first. Your first answers count, and
  after a miss the runner asks for one line in your own words: "Next time I
  see ..., I check ...".
- Two exercises have a `BRIEF.md` and no code. You make the program in a
  folder of your own and write the path of that folder into `WHERE`. The one in chapter
  10 is small and goes with you step by step. The last one of the course does not.

`npm run drill` asks you five triage cases, from the triage exercises you
have done and from chapters you have finished, without saying what they are
about. The kinds of mistake you missed come back first. The runner calls
them cues, and they are listed in
[guides/instincts.md](guides/instincts.md). Read that after you have met a
few of them, not before.

Your answers and progress are kept in `.typescriptlings/`, which git
ignores.

New exercises and repairs come in with these two commands. The first sets your edited
exercise files aside for the pull and puts them back after:

```
git pull --rebase --autostash
npm install
```

[Getting started](guides/getting-started.md#7-get-updates) says what to do when git reports a
conflict, how to keep your answers in commits, and how to start an exercise again.

Some exercises in 27_idioms and 29_tooling check how your code is written
by reading the source. A correct solution written another way can fail
those checks. When that happens the check is wrong, not you, and we are
sorry for the trouble. Copy ours from `solutions/` and compare the two.

## Chapters

Each chapter is a few small exercises on its subject, and no more than a
start. You will need other sources for the rest.

| Chapter               | A first look at                                                              |
| --------------------- | ---------------------------------------------------------------------------- |
| 01_basics             | variables, text, numbers, money in cents                                     |
| 02_narrowing          | `typeof`, missing values, unions                                             |
| 03_loops              | `for...of`, `entries()`, labels                                              |
| 04_functions          | defaults, options, closures, `this`                                          |
| 05_arrays             | copies, sorting, `reduce`                                                    |
| 06_objects_classes    | shapes, `readonly`, private fields                                           |
| 07_maps_sets          | `Map`, `Set`, grouping                                                       |
| 08_json               | parsing data you do not trust, dates, missing values                         |
| 09_types              | `unknown`, `satisfies`, branded ids                                          |
| 10_errors             | passing on, wrapping and handling errors                                     |
| 11_generics           | type parameters, constraints, `keyof`                                        |
| 12_promises           | `await`, `Promise.all`, forgotten promises                                   |
| 13_async_control      | cancelling, timeouts, limits on parallel work, one worker thread             |
| 14_testing            | writing tests that catch a broken copy                                       |
| 15_modules            | imports, `exports`, cycles                                                   |
| 16_compiler_config    | the compiler settings of this repo                                           |
| 17_http_client        | `fetch`, status codes, timeouts                                              |
| 18_http_server        | routes, middleware, shutdown, with `node:http` and Hono                      |
| 19_databases          | a little SQL, why a query gets slow, and changing a table that is in use     |
| 20_stdlib_modern      | a few newer parts of the platform, such as Temporal                          |
| 21_validation_arktype | checking data with arktype                                                   |
| 22_validation_zod     | checking data with zod                                                       |
| 23_ecosystem          | property tests, TypeBox, OpenAPI, some libraries you may meet                |
| 24_architecture       | where checks, settings and dependencies go; code for Node and the browser    |
| 25_library_design     | small APIs, options, not breaking callers                                    |
| 26_web_app            | escaping, forms, cookies, a file upload                                      |
| 27_idioms             | some habits from other languages, rewritten in TypeScript                    |
| 28_instinct           | predicting, shrinking a bug, refactoring in stages                           |
| 29_tooling            | bisect, profiles, lint settings, slow types, a little git                    |
| 30_type_level         | types that rule out a mistake, and when a plain one is better                |
| 31_beyond_rest        | a little GraphQL, gRPC and server-sent events, and when plain REST is enough |
| 32_latest             | some of what is new in Node 26 and TypeScript 7.1                            |
| 33_on_your_own        | three tasks with less help than the others                                   |

Chapters 10, 12 to 14, 16 and 18 to 33 each have a README with more
background. 10_errors and 24 to 29 are about judgement: read their READMEs
before you start them. Nothing in `exercises/` or `solutions/` is for
production; 26_web_app in particular writes some of its security by hand so
that you can see it, and its README names the library to use in real code.

## Extra packs

Most packs need something installed, so each one is off until you set it up. `npm run extras` shows
what each one teaches and needs. There are three so far:

- `postgres`: five exercises for after chapter 19. A move from SQLite, a failed statement in a
  transaction, isolation, changing a busy table, and reading a query plan.
- `tracing`: three exercises for after chapter 18, with OpenTelemetry. Spans that always end, one trace
  across two services, and what never belongs in a span. It installs a few packages of npm and starts nothing.
- `deploy`: three exercises for after chapter 33. Settings and secrets from outside, the difference between alive and
  ready, and a worker that gives its work back when it is stopped. It installs nothing. Its README explains a
  Dockerfile, which we have never built.

`npm run setup -- postgres` shows each step with its command and asks before it does
anything. `npm run setup -- postgres --remove` undoes it. The pack postgres starts a server of its own and
leaves other databases alone. It uses the Postgres programs, or a container. Only the
programs were tested, with Postgres 17 on Linux.

## After the course

Nearly every exercise gave you a folder, a `tsconfig.json` and tests that
were already there. In `10_errors/11_first_own_program` you made a small program with help at each
step. The last one, `33_on_your_own/03_from_an_empty_folder`, gives no steps: it says what a
program has to do, and you make the folder, the
files and the names. Take an evening or two for it.

After that, write a small program of your own in the same way. Take something
you would use yourself and can finish in an evening or two, and write down in
one sentence what it has to do. Nobody else will tell you when it is done.

- `git init`, and a `.gitignore` before the first commit. `node_modules/`
  goes in there.
- `npm init`, then `npm install --save-dev typescript @types/node`: the
  compiler and the types of Node, which only you need, not the finished
  program. Read the `package.json`: does `"type"` say what you want?
- A `tsconfig.json` in which you can give a reason for each line.
  [16_compiler_config](exercises/16_compiler_config/README.md) has the
  reasons for ours. Its `include` names our folders, so write your own.
- A first test, before the program can do much. See it fail once.
- One command that runs the type check and the tests, and a commit each time
  it passes.

You will get stuck on something that no exercise had. That is the part this
course could not give you.

## What it cannot do

The course checks what a test can check: syntax, a small part of the platform, and some of TypeScript's
idioms. It does not teach most of what makes someone good at the job, and it cannot grade taste, API
judgement, or debugging something that only breaks under real load. The judgement chapters (24 to 29) try
to get a little closer, with predictions, judging exercises and staged refactors, and so do the triage,
review and first-move exercises from chapter 05 on. All of these are still young. No learner has worked through the judgement chapters yet; that trial is still owed.

A finished chapter in `list` means that the tests passed, not that you can use the idea on a problem
nobody wrote an exercise for.

## Not included

- Setting up an editor. Any editor for code will do.
- Type puzzles for their own sake.
  [type-challenges](https://github.com/type-challenges/type-challenges) does
  that well. What the course has instead is a few types that rule out a mistake: a
  payment that cannot lose its card number, an order that cannot be sent
  before it is paid. It also asks when a plain type and a check at run time
  are the better choice.
- Front-end frameworks, the DOM and bundlers. The exercises run in Node, and Node is all you need. How the
  browser and Bun differ from it is in one guide, [How your code runs](guides/how-your-code-runs.md), with
  a page to try out.
- A guided course. The exercises assume you read the comment at the top of
  each file, with the [TypeScript handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
  or a book alongside.

## Known quirks

- Your editor reports errors under `exercises/`. They are the exercises.
- One check takes about a second. Exercises in
  14_testing and 23_ecosystem/02 take longer, because the grader runs your
  tests once for each broken copy, and so does 29_tooling/04, whose slow
  type is the exercise. 33_on_your_own/02 and 03 start a program many times
  and take five to ten seconds, on a busy computer up to a minute.
- `watch` re-checks from the exercise you are on. Breaking an earlier one
  again shows up in `npm run list`, not in `watch`.
- `node:sqlite` is a release candidate in Node 26. Its API may still change.
- Linting is Biome, not ESLint. TypeScript 7.0 shipped no compiler API for
  typescript-eslint to use; 7.1 ships one (`typescript/sync`), which
  27_idioms and 29_tooling use directly.
- The CPU profile in 29_tooling/02 and the slow type in 29_tooling/04 were
  measured on one computer; numbers on yours will differ.
- Most of the exercises are new, and no learner has worked through those yet. They were
  tested by their authors and by programs. If one stops you, the fault may be ours.
- This version has only been run on Linux. macOS, Windows, the checks on GitHub and the
  git hooks are untested.
- An exercise that gets a new number starts without your saved hints and predictions.

## Guides

- [Getting started](guides/getting-started.md): installing, the first exercise, updates,
  starting again, and what common messages mean.
- [How your code runs](guides/how-your-code-runs.md): the event loop, gaps, workers and memory, with small programs to
  predict, in Node and, more briefly, in the browser and in Bun. For after chapter 13.
- [Writing an exercise](guides/writing-exercises.md), for people who want to change the
  course. They run `npm run hooks` once, and git then checks each commit and push. Do not run it to
  solve the exercises: it refuses a push with a solved one.
- [Extra packs](guides/extras.md): the commands in detail, and how to add a pack
- [Recall exercises and their plan](guides/recall.md)
- [The cues behind triage, review and first-move exercises](guides/instincts.md)
- [The latest chapter and its rotation](guides/latest.md)
- [Credits and further reading](CREDITS.md)

## Licence

MIT. See [LICENSE](LICENSE).

## Lore

The name and the format come from [rustlings](https://github.com/rust-lang/rustlings),
by way of its sibling [golings](https://github.com/smithlings/golings), whose
chapter list this one started from. Where Go and TypeScript differ, the
chapters follow TypeScript: goroutines and channels became promises and
abort signals, and three chapters were added for validation and
architecture, because most bugs in a web service come from data that was
never checked, or from code in the wrong layer.

Have fun learning!

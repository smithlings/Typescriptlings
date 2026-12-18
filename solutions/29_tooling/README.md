# Tooling: let the machine look

Most of the time spent on a bug goes into finding it. Each exercise here
starts from a symptom: a wrong total somewhere in 40 commits, a slow export,
a slow type check, review comments that keep repeating. This table names
the tool for each, after you have met the problem.

| Problem                                   | Tool here                                                  | Elsewhere                                            |
| ----------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------- |
| which commit broke it? (01)               | `git bisect run`                                           | the same in every language                           |
| where does the time go? (02)              | `node --cpu-prof`, Chrome DevTools or VS Code              | pprof (Go), py-spy, async-profiler                   |
| the team's rules, checked by machine (03) | Biome rules and options in its config                      | ESLint, golangci-lint, Ruff                          |
| the type check is slow (04)               | `tsc --extendedDiagnostics`, `tsc --generateTrace`         | `go build -debug-actiongraph`, `mypy --timing-stats` |
| a check no linter has (05, 10)            | the TypeScript 7 API (`typescript/sync`, `typescript/ast`) | go/ast, Python `ast`, ESLint custom rules            |
| which code do my tests run? (06)          | `node --test --experimental-test-coverage`                 | c8, coverage.py, `go test -cover`                    |
| a rule every commit must pass (07, 09)    | a script called from a git hook (lefthook here)            | pre-commit, husky                                    |

## What checks each exercise

| Gate      | You produce          | What checks it                                                     | Exercises      |
| --------- | -------------------- | ------------------------------------------------------------------ | -------------- |
| 4 Answer  | one line in `ANSWER` | a SHA-256 of it, so the answer is not in the repo                  | 01, 02, 04, 06 |
| 11 Corpus | a config or a script | the test runs it on corpus/ and wants exactly the planted problems | 03, 05, 07, 10 |
| 1 Predict | `PREDICT.md` answers | the runner waits for them and keeps your first answers             | 02, 11         |
| 12 Choice | `CHOOSE.md`          | nothing is graded: the runner shows two designs                    | 08, 09         |

## Commands

```
git clone path/to/history.bundle /tmp/invoice   # a bundle is a repo in one file
git bisect start BAD GOOD
git bisect run sh -c 'out=$(node invoice.ts march.csv) || exit 125; echo "$out" | grep -q "total 1024.59"'
git bisect reset

node --cpu-prof bench.ts                         # writes CPU.*.cpuprofile; open it in DevTools or VS Code
node --prof bench.ts && node --prof-process isolate-*.log   # text, but blames inlined callees' callers

npx biome lint --config-path lint.json --reporter=json corpus

npx tsc -p dir --extendedDiagnostics            # types, instantiations, check time
npx tsc -p dir --generateTrace /tmp/trace       # a timeline for chrome://tracing or Perfetto

node --test --experimental-test-coverage x.test.ts   # line, branch and function coverage
```

## Rules the exercises drill

1. In `git bisect run`, exit 125 means "cannot test this commit". A commit
   that does not run is not a bad commit; counting it as bad ends the
   search on the wrong one. Do not trust commit subjects ("Fix rounding")
   over the search.
2. Profile before you optimise, and sort by self time. The code that looks
   expensive (a regex, a date formatter) is often not where the samples
   land. Work that grows with two inputs at once is.
3. A lint config is a list of decisions: rules the team wants on, defaults
   it does not want, and options. Check it on a corpus that holds both
   kinds of line, the ones to flag and the ones to leave alone.
4. Measure the type checker like any program. A declared type is checked
   even if nothing uses it, and recursion over a big union multiplies.
5. When no tool does the check you need, write one on the parser, not on
   text. Test it on planted problems and on look-alikes in comments and
   strings.
6. Coverage tells you what is not tested, never what is. A branch inside a
   line, or a combination of conditions, can stay unrun while every line
   shows as covered.
7. A pre-commit check lists every problem, not the first, and signals
   through its exit code.

The profile in 02 and the slow type in 04 are synthetic: the data and the
type were made to show the effect, and the times come from your machine.
The gap between the hot spot and the rest is large on any machine.

Further reading: [git bisect](https://git-scm.com/docs/git-bisect),
[Node CLI options](https://nodejs.org/api/cli.html),
[Biome linter](https://biomejs.dev/linter/),
[TypeScript performance wiki](https://github.com/microsoft/TypeScript/wiki/Performance),
and [node:test coverage](https://nodejs.org/api/test.html#collecting-code-coverage).

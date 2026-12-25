# The modern standard library

Node and the language now ship much of what projects used to install a
package for. Everything here is built into Node 26, with nothing to
install:

- `util.parseArgs` reads command-line flags in every common form.
- `node:fs/promises` reads and writes files without blocking other
  requests.
- `using` and `await using` release a resource when its block ends, however
  it ends.
- `pipeline` from `node:stream/promises` sends data no faster than the
  other end takes it, and closes both ends when one fails.
- `Temporal` does calendar arithmetic that `Date` gets wrong across clock
  changes and short months.
- `Intl` writes numbers, prices and dates the way the reader's locale does.
- `crypto.timingSafeEqual` compares secrets without leaking them through
  timing.

Before adding a dependency, check whether Node or the language already has
it. The type declarations in `node_modules/@types/node` document every Node
API offline, with its options.

## Predict and recall

Exercises 04, 09, 10 and 11 have a `PREDICT.md`: write your answers under its questions
before the runner will test them. Exercise 09 starts from a ticket: read what
people collected in `evidence.md`, find the cause, then repair it. Exercise 10
is a puzzle: one sentence says what must hold, and the design is yours. Exercise 12
has a `TRIAGE.md` with short pieces of code: say of each whether it is fine, broken, or
depends on something you cannot see. Exercise 13 has no code to fix: its `FIRST.md` describes a
symptom, and you choose which check to run. The last two exercises, `14_recall_report_download` and
`15_recall_rate_files`, each bring back an idea from an earlier chapter without saying which; their
`PREDICT.md` asks you to name it first.

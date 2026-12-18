# The modern standard library

Node and the language now ship much of what projects used to install a
package for. Everything here is built into Node 26, with nothing to
install:

- `util.parseArgs` reads command-line flags in every common form.
- `node:fs/promises` reads and writes files without blocking other
  requests.
- `using` and `await using` release a resource when its block ends, however
  it ends.
- `Temporal` does calendar arithmetic that `Date` gets wrong across clock
  changes and short months.
- `Intl` writes numbers, prices and dates the way the reader's locale does.
- `crypto.timingSafeEqual` compares secrets without leaking them through
  timing.

Before adding a dependency, check whether Node or the language already has
it. The type declarations in `node_modules/@types/node` document every Node
API offline, with its options.

## Predict and recall

Exercise 04 has a `PREDICT.md`: write your answers under its questions
before the runner will test it. The last exercise, `08_recall_report_download`,
brings back an idea from an earlier chapter without saying which; its
`PREDICT.md` asks you to name it first.

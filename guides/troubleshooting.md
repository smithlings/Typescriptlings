# Troubleshooting

[Getting started](getting-started.md#10-when-something-goes-wrong) lists the common error
messages. These are the slow, odd or untested parts. If an exercise looks wrong, open an
[issue](https://github.com/smithlings/typescriptlings/issues). Most of them are new.

- macOS, Windows, the checks on GitHub and the git hooks are untested.
- One check takes about a second. 14_testing and 23_ecosystem/02 take longer, because the
  grader runs your tests once for each broken copy. So does 29_tooling/04, whose slow type is
  the exercise. 33_on_your_own/02 and 03 start a program many times and take five to ten
  seconds, on a busy computer up to a minute.
- `watch` re-checks from the exercise you are on. If you break an earlier one again, only
  `npm run list` shows it.
- An exercise that gets a new number starts without your saved hints and predictions.
- `node:sqlite` is a release candidate in Node 26. Its API may still change.
- Linting is Biome, because TypeScript 7.0 shipped no compiler API for typescript-eslint to
  use. 7.1 ships one (`typescript/sync`), which 27_idioms and 29_tooling use directly.
- The CPU profile in 29_tooling/02 and the slow type in 29_tooling/04 were measured on one
  computer. Your numbers will differ.
- `npm run hooks` is for people who change the course. Do not run it to solve the exercises:
  it refuses a push with a solved one.

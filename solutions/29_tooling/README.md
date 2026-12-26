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
| one change does two things (14)           | `git add -p`                                               | the same in every language                           |
| a commit that others have was wrong (15)  | `git revert`                                               | the same in every language                           |

## What checks each exercise

| Gate          | You produce                                  | What checks it                                                     | Exercises      |
| ------------- | -------------------------------------------- | ------------------------------------------------------------------ | -------------- |
| 4 Answer      | one line in `ANSWER`                         | a SHA-256 of it, so the answer is not in the repo                  | 01, 02, 04, 06 |
| 11 Corpus     | a config or a script                         | the test runs it on corpus/ and wants exactly the planted problems | 03, 05, 07, 10 |
| 1 Predict     | `PREDICT.md` answers                         | the runner waits for them and keeps your first answers             | 02, 11, 16, 17 |
| 12 Choice     | `CHOOSE.md`                                  | nothing is graded: the runner shows two designs                    | 08, 09         |
| 14 Review     | `REVIEW.md`: comments on `change.diff`       | the runner counts the problems you found and your false alarms     | 12             |
| 15 First move | `FIRST.md`: which check comes first, and why | the runner shows what the check returns and counts your moves      | 13             |
| History       | `result.bundle`: your commits in one file    | the test clones it and runs the commits                            | 14, 15         |

## Commands

```
git clone path/to/history.bundle /tmp/invoice   # a bundle is a repo in one file
git bisect start main v1.0                       # a bad commit first, then a good one
git bisect run sh -c 'out=$(node invoice.ts march.csv) || exit 125; echo "$out" | grep -q "total 1024.59"'
git bisect reset

node --cpu-prof bench.ts                         # writes CPU.*.cpuprofile; open it in DevTools or VS Code
node --prof bench.ts && node --prof-process isolate-*.log   # text, but blames inlined callees' callers

npx biome lint --config-path lint.json --reporter=json corpus

npx tsc -p dir --extendedDiagnostics            # types, instantiations, check time
npx tsc -p dir --generateTrace /tmp/trace       # a timeline for chrome://tracing or Perfetto

node --test --experimental-test-coverage x.test.ts   # line, branch and function coverage
```

## Git, from the first commit

Exercises 14 and 15 work with git. You need no account and no server for them.

| Word             | What it means                                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| repository, repo | a folder whose history git keeps, in a hidden folder `.git`                                                                    |
| commit           | one saved step, with a hash (its name), an author and a message                                                                |
| message          | says what the commit does. Its first line is the subject, which short lists show                                               |
| staged           | chosen for the next commit. `git add` stages, `git commit` saves what is staged                                                |
| untracked        | a new file that git does not follow yet. `git status` lists it, `git diff` does not show it, and `git commit -a` leaves it out |
| branch           | a line of commits with a name. `main` is the usual first one                                                                   |
| `HEAD`           | the commit you are on. `HEAD~1` is the one before it                                                                           |
| clone            | a copy of a repo with its whole history                                                                                        |
| `origin`         | the place a clone came from. `origin/box` is its branch `box`                                                                  |
| merge            | brings the commits of another branch into yours                                                                                |
| conflict         | both branches changed the same lines, so you have to say what they become                                                      |
| revert           | a new commit that does the opposite of an older one                                                                            |
| bundle           | a whole repo in one file. The exercises use it to give you a history, and to get yours                                         |

```
git status                    # what is changed, new or staged, and what you can do next
git diff                      # what is changed and not staged
git diff --staged             # what the next commit will have
git add queue.ts              # stage a whole file
git add -p queue.ts           # stage parts of it: y takes a piece, n leaves it, q stops
git restore --staged queue.ts # take it out again; the file keeps your change
git commit -m "Say what it does"
git log --oneline             # the commits, newest first
git show HASH                 # what one commit changed
git revert --no-edit HASH     # take one back with a new commit
git merge origin/box          # bring in a branch
git merge --abort             # stop in the middle of a conflict; all is as before
```

**A long text fills the screen** after `git diff` or `git log`, with a `:` at the bottom:
the space bar shows more, and `q` closes it.

**`git add -p` asks about one piece after the other.** Git calls a piece a hunk. Answer `y`,
`n` or `q`, each with Enter. `?` explains the other letters, but you do not need them here.
It does not ask about a new file: stage that with plain `git add`. Afterwards `git status`
can list one file as staged and as not staged, and that is right, because it has pieces of
both kinds. If you read "Your edited hunk does not apply", answer `n`, and git asks about
the piece again.

**A conflict** stops `git merge`. Git has written both versions into the file:

```
<<<<<<< HEAD
the lines as your branch has them
=======
the lines as the other branch has them
>>>>>>> origin/box
```

Write the text you want in their place, and delete the three marks. Then `git add` the file
and `git commit`. Without the `add`, commit stops and speaks of "unmerged files".

**An editor opens** when you leave out `-m`, or `--no-edit` after revert and merge. Git
wants a message. Often one is there already, and you only have to save and close:

- `GNU nano` at the top: write, then press Ctrl+O, Enter, Ctrl+X.
- Otherwise it is probably vi: press `i`, write, press Esc, type `:wq` and press Enter.

Git ignores the lines that begin with `#`. If the message is empty, no commit is made.

**You can ignore** the hints about the name `master` when you clone, the advice to use
`git push`, and all the lines with `#` in the message of a merge.

**Everything went wrong:** go back to the course's folder and delete the clone, with
`rm -rf /tmp/karaoke` in exercise 14 and `rm -rf /tmp/pancakes` in exercise 15. Then begin
again with the first command in `doc.ts`. Nothing in the course's folder depends on the clone.

### Lose a commit and get it back

Try this once in the clone of exercise 14, after you have handed it in. In exercise 15 the
last commit is a merge, and going back from it takes several commits away.

```
git log --oneline             # look at the subject of the first line
git reset --hard HEAD~1       # go back one commit
git log --oneline             # that commit is gone
git reflog                    # every commit you have been on, newest first
git reset --hard 'HEAD@{1}'   # go to where you were one step ago
git log --oneline             # and it is back
```

Git keeps lost commits for some weeks. It cannot bring back changes that were never in a
commit, and `reset --hard` throws those away too.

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
8. One commit does one thing, and it runs in a fresh clone. Your folder can
   hold a file that the commit does not have.
9. A commit that others have stays. Take it back with a new one.
10. In a conflict, find out what each side wanted. The messages often say it,
    and the right text is often in neither side.

The profile in 02 and the slow type in 04 are synthetic: the data and the
type were made to show the effect, and the times come from your machine.
The gap between the hot spot and the rest is large on any machine.

Further reading: [git bisect](https://git-scm.com/docs/git-bisect),
[Node CLI options](https://nodejs.org/api/cli.html),
[Biome linter](https://biomejs.dev/linter/),
[TypeScript performance wiki](https://github.com/microsoft/TypeScript/wiki/Performance),
[node:test coverage](https://nodejs.org/api/test.html#collecting-code-coverage),
and the first three chapters of [Pro Git](https://git-scm.com/book/en/v2).

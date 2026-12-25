# Instinct: predicting, isolating, and paying for a design

Knowing the language does not tell you where a bug is, or what a change
will cost. This chapter practises those judgements, and the runner checks
every exercise.

## The gates

| Gate                    | You produce                                  | What checks it                                                                          | Exercises              |
| ----------------------- | -------------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------- |
| 1 Predict               | `PREDICT.md` answers                         | the runner waits for them and keeps your first answers                                  | 01, 02, 13, 16, 18, 19 |
| 2 Breaking input        | a table row or a fast-check case             | the test runs it on a frozen copy of the shipped code, which must fail                  | 03, 04                 |
| 3 Minimise              | the same file, cut down                      | the same error still happens and the file is short                                      | 05                     |
| 4 Answer                | one line or a list in `ANSWER`               | a SHA-256 of it, so the answer is not in the repo                                       | 06, 07                 |
| 5 and 6 Stages and cost | code that grows                              | later stages run after earlier ones pass; lines changed are shown next to the reference | 10                     |
| 8 Composition           | nothing extra                                | each part passes its own tests, the joined test fails                                   | 08, 09, 13             |
| 10 Log                  | `LOG.md`                                     | at least 3 entries, no empty section; compare with the reference log                    | 06                     |
| 12 Choice               | `CHOOSE.md`                                  | nothing is graded: the runner shows two designs and how each took a change              | 11, 12                 |
| 13 Triage               | `TRIAGE.md`: verdicts, and how sure you are  | the runner compares each one with a key and explains it before the next                 | 14                     |
| 15 First move           | `FIRST.md`: which check comes first, and why | the runner shows what the check returns and counts your moves                           | 15, 17                 |

- **Predict first.** A wrong prediction is useful: it shows where your
  picture of the event loop differs from the event loop.
- **Break it first.** Find an input the code gets wrong before you fix
  it, and keep it as a test. fast-check does the same search for you and
  shrinks what it finds to the smallest case.
- **Shrink a failure.** Deleting code while the bug stays alive finds the
  cause faster than reading for it, and leaves a reproduction you can
  hand to someone else.
- **Keep a log.** On a long hunt, write the hypothesis, the test and the
  result before the next change.
- **Blast radius.** Before changing a function, list what reaches it:
  re-exports, namespaces, dynamic imports, and functions passed by name.
- **Parts that disagree.** A cache whose callers mutate what they get,
  two layers that both retry. Test them joined, under fake timers.
- **Judge quickly, then check yourself.** Say what is fine, what is broken
  and what depends on a fact you do not have, and how sure you are. Whether
  your 90% is right nine times out of ten is worth knowing.
- **Choose the first move.** A message has facts and an explanation in it.
  Take the cheapest check that could prove the explanation wrong.
- **Stages.** A design that makes the next change cheap is usually the
  better one, even when both pass today.

## What this chapter cannot do

These exercises can name the habits and show each one a few times. They
cannot make them instinct. That comes from repetition on code you care
about, where nobody planted the bug and the tests were not written to
point at it. Finish typescriptlings, build something real, and use these
habits on your own bugs.

Further reading: Andreas Zeller, _Why Programs Fail_, the chapter
"Simplifying Problems"; Simon Tatham,
[How to Report Bugs Effectively](https://www.chiark.greenend.org.uk/~sgtatham/bugs.html);
and the [fast-check documentation](https://fast-check.dev).

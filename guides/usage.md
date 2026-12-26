# Using typescriptlings

Open the file that `watch` names and read the comment at the top. In the first chapters it has
a short TODO list. Later, `Done when:` says what the code has to do. The tests are next to it,
in the file that ends in `.test.ts`.

## Commands

| Command                               | What it does                                                                     |
| ------------------------------------- | -------------------------------------------------------------------------------- |
| `npm run watch`                       | starts at the first open exercise                                                |
| `npm run list`                        | shows what is done. It tests only the exercises without the `I AM NOT DONE` line |
| `npm run run -- 03_loops/02_entries`  | checks one exercise                                                              |
| `npm run hint -- 03_loops/02_entries` | shows one more hint each time                                                    |
| `npm run drill`                       | asks five triage cases from what you have finished                               |
| `npm run verify`                      | checks every exercise once                                                       |
| `npm run extras`                      | shows the [extra packs](extras.md)                                               |

A part of the name is enough when only one exercise has it. Look into `solutions/` after you
have a passing answer, to compare yours with ours.

## Kinds of exercise

Some exercises ask more of you than a passing test:

- With a `PREDICT.md`, nothing runs until you answer its questions and write `yes` under the
  last one. Once you pass, the runner shows our answers next to yours.
- A recall exercise repeats an idea from an earlier chapter without saying which. Chapters 08
  to 29 end with one or two of them. After the pass the runner tells you.
- A judging exercise has a `CHOOSE.md`. Once your tests pass, the runner shows two working
  designs and asks which you would rather change for a coming requirement. Then it shows the
  change in both. There is no right answer and no score.
- A staged exercise adds tests one stage at a time. The runner prints what each stage cost you
  next to what it cost our solution.
- In a `TRIAGE.md` you say of each snippet whether it is fine, broken, or depends on something,
  and how sure you are. There is no code to fix.
- In a `REVIEW.md` you comment on a pull request. False alarms count as well as finds.
- In a `FIRST.md` you get a symptom and choose which check to run first.
- Two exercises have a `BRIEF.md` and no code. You make the program in a folder of your own and
  write the path of that folder into `WHERE`.

In triage, review and first-move exercises your first answers count. After a miss the runner
asks for one line in your own words: "Next time I see ..., I check ...". `drill` asks about the
mistakes you missed first. The runner calls them cues.

Your answers and progress are kept in `.typescriptlings/`, which git ignores.

## Checks on how the code is written

Some exercises in 27_idioms and 29_tooling read your source. A correct solution written another
way can fail those checks. When that happens the check is wrong, not you, and we are sorry for
the trouble. Copy ours from `solutions/` and compare the two.

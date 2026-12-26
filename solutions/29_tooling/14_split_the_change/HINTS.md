Hints for this exercise, from far to near. Take one at a time.

## Ask git what there is

`git status` lists every file that is not as in the last commit, and `git diff` shows the
changes. They do not show the same: a file that git has never seen is only in the list. For
each piece, ask whether it belongs to the repair, to `--only`, or to nothing.

## A commit takes only what you put into it

`git add` chooses what goes into the next commit. queue.ts has pieces of both parts, so do not
add it whole for the first commit. `git add -p queue.ts` asks about each piece: `y` takes it, `n`
leaves it. `git diff --staged` then shows what the commit will have.

You can also do it without questions. Copy the file away, take the two pieces of `--only` out in
your editor, commit, and copy the file back.

## Your folder has more than the commit

queue.ts now runs on your computer because time.ts lies next to it. Somebody who clones the
commit gets only what is in the commit. So the repair needs both files. `git commit -a` does not
help: it takes changed files, and leaves out new ones.

## The commands, one after the other

First delete the DEBUG line from queue.ts. Then, in /tmp/karaoke:

    git add -p queue.ts
    git add time.ts
    git commit -m "Count the seconds of a song as seconds"
    git add queue.ts
    git commit -m "Print one singer with --only"

Answer `y` to the first question and `n` to the second one. Without questions, copy the file with
`cp queue.ts /tmp/queue-with-only.ts`. Then delete the line that begins with `const only`, and the
`if (...)` in front of `console.log`, and run `git add queue.ts` in place of the first command.
After the first commit, `cp /tmp/queue-with-only.ts queue.ts` brings the rest back.

At the end go back with `cd -` and hand in with the last command in doc.ts.

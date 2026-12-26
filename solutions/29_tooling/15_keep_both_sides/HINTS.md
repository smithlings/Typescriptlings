Hints for this exercise, from far to near. Take one at a time.

## Stage 1: find the commit, and leave it where it is

`git log --oneline` prints a line for each commit, newest first, with a short hash in front.
`git show` with that hash prints what the commit changed. The one to take back is not the last
one, so going back to an older state would lose the good ones too.

## Stage 1: let git write the opposite

    git revert --no-edit HASH

Put in the hash of "Remove the list of what is inside". The new commit brings back the deleted
file and the lines that used it. Check with `node order.ts 2 nut`, then go back with `cd -` and
hand in with the last command in doc.ts.

## Stage 2: read why, not only what

After `git merge origin/box`, open price.ts. Between `<<<<<<<` and `=======` is the line of main,
and between `=======` and `>>>>>>>` the line of the branch. The code does not say what should
happen on a Sunday with a box. The message of the branch's first commit does: `git log
origin/box` shows it.

## Stage 2: write the line, then finish the merge

Delete both lines and the three lines with the marks. Write one line in which the discount is
multiplied before the box is added:

    return each * order.count * (order.sunday ? 0.9 : 1) + (order.box ? 200 : 0);

Then tell git that the file is ready, and finish:

    git add price.ts
    git commit --no-edit

Go back with `cd -` and hand in with the last command in doc.ts again.

# The latest chapter and its rotation

The last chapter, `exercises/NN_latest`, holds one exercise per notable
JavaScript or TypeScript feature that is new in the toolchain this repo
targets, and nothing older. `.nvmrc` and `engines` in `package.json` name
the Node release, `package.json` names the TypeScript release, and the
chapter README names both in its title. Today they are Node 26 and
TypeScript 7.0.

A feature is "new" when it reached the current ECMAScript edition, or it
runs unflagged in the targeted Node and is typed in TypeScript's `esnext`
lib for the first time. A feature that runs but is not typed (such as
`Math.sumPrecise` in TypeScript 7.0) waits for the next rotation.

When Node or TypeScript ships a release the repo moves to, the chapter's
exercises move into the topical chapters they belong to, and the chapter is
rebuilt. The directory keeps its name.

## The rule

1. Every exercise in latest has a row in the chapter README's table saying
   which chapter it moves to. An exercise without a destination does not
   get merged.
2. The chapter's mixed exercise is deleted at rotation. The exercises that
   moved already cover its ideas.
3. Nothing in the rest of the repo may depend on latest. Other chapters may
   use current APIs (10_errors uses `Error.isError`), but they teach them in
   their own header.
4. After rotation, no chapter may still teach what the new release
   replaced. If a release adds a built-in answer to something a chapter
   does with a package or a hand-rolled helper, that chapter changes in the
   same rotation, and so does the table in
   [writing-exercises.md](writing-exercises.md).

## Steps for a new release

Using Node 28 as the example.

1. Change `.nvmrc` to `28` and `engines.node` to `>=28`. Update TypeScript
   and `@types/node` in `package.json` if they moved too.
2. Run `node runner/main.ts verify solutions`. A release can change
   behaviour as well as add API. Fix anything that fails before moving
   files.
3. Move each exercise to the chapter its table row names, in both
   `exercises/` and `solutions/`. Put it before that chapter's mixed
   exercise and renumber the chapter so there are no gaps.
4. Edit the moved headers. "New in ES2026" becomes a plain explanation with
   "(ES2026)" after the first mention.
5. Delete the old mixed exercise from both trees.
6. Apply rule 4: grep the other chapters, the table in
   `guides/writing-exercises.md`, and `exercises/23_ecosystem/README.md` for
   anything the release makes outdated.
7. Read the Node release notes, the TypeScript release notes, and the
   [TC39 finished proposals](https://github.com/tc39/proposals/blob/main/finished-proposals.md).
   Pick the changes a working web developer will meet. Probe each one with
   `node -e` and with `tsc` before writing about it. Write one exercise
   each, then a mixed exercise that also uses an earlier chapter.
8. Rewrite the chapter README: the releases, the table with a destination
   for every exercise, and the features left out with the reason for each.
9. Run both checks: every exercise fails as shipped, every solution passes.
10. Add any new source to `CREDITS.md`.

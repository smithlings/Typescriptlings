# The latest chapter and its rotation

The chapter `exercises/NN_latest` holds one exercise per notable
JavaScript or TypeScript feature that is new in the toolchain this repo
targets, and nothing older. `.nvmrc` and `engines` in `package.json` name
the Node release, `package.json` names the TypeScript release, and the
chapter README names both in its title. Today they are Node 26 and
TypeScript 7.1.

A feature is "new" when it reached the current ECMAScript edition, or it
runs unflagged in the targeted Node and is typed in TypeScript's `esnext`
lib for the first time. A feature that runs but is not typed (such as
`Iterator.concat` in TypeScript 7.0) waits until TypeScript types it, and
one that is typed but does not run (such as `Math.sumPrecise` in
TypeScript 7.1 on Node 26) waits until Node ships it.

When the repo moves to a new Node major, or a new TypeScript major, the
chapter's exercises move into the topical chapters they belong to, and the
chapter is rebuilt (a rotation). When only TypeScript moves by a minor
release (7.0 to 7.1, with Node unchanged), there is no rotation: the
features that release makes "new" are added to the chapter as extra
exercises before its mixed exercise, the mixed exercise is renumbered, and
the chapter README title and table are updated. That is how 7.1 added
`Iterator.concat` and `JSON.rawJSON` to the Node 26 chapter. A minor
brings too little to fill a chapter, and rotating would move exercises
out after only a few months. The directory keeps its name either way.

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

## Steps for a TypeScript minor (no rotation)

1. Update TypeScript in `package.json` and run
   `node runner/main.ts verify solutions`. Fix anything that fails.
2. Probe what the release newly types with `node -e` and with `tsc`. Run
   `tsc` on a scratch file outside the repo, or pass `--ignoreConfig`:
   since TypeScript 7.1, `tsc file.ts` in a directory that has a
   `tsconfig.json` stops with error TS5112 instead of compiling the file.
   For example
   `npx tsc --ignoreConfig --noEmit --strict --lib esnext --target esnext probe.ts`.
3. Write one exercise per new feature, add it before the mixed exercise,
   renumber the mixed exercise, and use the feature in it if it fits.
4. Update the chapter README: title, table row with a destination for
   each new exercise, and the left-out list.
5. Run both checks: every exercise fails as shipped, every solution passes.

## Steps for a new release (rotation)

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
   `node -e` and with `tsc` before writing about it. Inside the repo, a
   `tsc probe.ts` needs `--ignoreConfig` (error TS5112 otherwise, since
   TypeScript 7.1); `tsc -p` with a config is unaffected. Write one exercise
   each, then a mixed exercise that also uses an earlier chapter.
8. Rewrite the chapter README: the releases, the table with a destination
   for every exercise, and the features left out with the reason for each.
9. Run both checks: every exercise fails as shipped, every solution passes.
10. Add any new source to `CREDITS.md`.

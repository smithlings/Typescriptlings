Hints for this exercise, from far to near. Take one at a time.

## Two lists

The test checks two things: the names the root module exports, and the
paths the package lets callers import. Each is decided in a different file.

## The names

`export *` re-exports every exported name of the other module. The
functions in index.ts still need the helpers, but importing a name does not
export it.

## The paths

Read the "exports" map in package.json. A pattern entry like "./*" maps
every file in the package. Only the entries listed are importable.

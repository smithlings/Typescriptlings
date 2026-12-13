# Databases with node:sqlite

These exercises use `node:sqlite`, the SQLite driver built into Node. In
Node 26 its stability is 1.2, Release Candidate: the API is close to final,
but it can still change in a minor release, and Node prints no warning for
it. Every test opens a fresh `:memory:` database, so there is nothing to
install or clean up.

The habits carry to any SQL database and driver (`pg`, `mysql2`, an ORM such
as Drizzle):

- Values go in through placeholders, never into the SQL string.
- Rows come back as loose records. Turn them into your own types in one
  place, the repository, and decide there what `NULL` means.
- Changes that must happen together go in one transaction.
- The repository translates driver errors that callers branch on (a
  duplicate email) into your own error classes, and lets the rest through.

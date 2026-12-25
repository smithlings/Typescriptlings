# Databases with node:sqlite

These exercises use `node:sqlite`, the SQLite driver built into Node. In
Node 26 its stability is 1.2, Release Candidate: the API is close to final,
but it can still change in a minor release, and Node prints no warning for
it. Every test makes its own database, in memory or in a temporary folder,
so there is nothing to install or clean up.

## SQL in a few lines

A database keeps its data in tables. Every row of a table has the same
columns, and the tables with their columns are called the schema. A program
sends statements in the language SQL. The driver is the code that carries
them to the database and brings the rows back.

```sql
CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT NOT NULL UNIQUE, cents INTEGER) STRICT;
INSERT INTO books (title, cents) VALUES ('Emma', 900);
SELECT title, cents AS price FROM books WHERE cents < 1000 ORDER BY title LIMIT 5;
UPDATE books SET cents = 800 WHERE title = 'Emma';
DELETE FROM books WHERE id = 1;
```

- `SELECT` names the columns, and `AS` gives one another name in the result.
  `WHERE` chooses the rows, `ORDER BY` sorts them (`DESC` turns the order
  round), and `LIMIT` stops after so many.
- One `=` compares, and text stands in single quotes. Without a `WHERE`,
  `UPDATE` and `DELETE` change every row.
- `COUNT(*)` counts rows and `SUM(cents)` adds up a column. With
  `GROUP BY title` they do so for each title.
- `NULL` stands where a row has no value. `DEFAULT 0` after a column gives
  the value for a row that names none.
- Rules in `CREATE TABLE` are called constraints, and the database refuses a
  row that breaks one. `PRIMARY KEY` is the column that tells the rows apart,
  `UNIQUE` allows each value once, `NOT NULL` wants a value, and
  `REFERENCES books (id)` wants one that stands in that other table.
- `STRICT` also refuses a value of the wrong type. With `IF NOT EXISTS`,
  `CREATE TABLE` does nothing when the table is there already.

## What carries over

The habits carry to any SQL database and driver (`pg`, `mysql2`, an ORM such
as Drizzle):

- Values go in through placeholders, never into the SQL string.
- Rows come back as loose records. Turn them into your own types in one
  place, the repository, and decide there what `NULL` means.
- Changes that must happen together go in one transaction. So does a read
  that decides what is written, when another process can write as well (08).
- The repository translates driver errors that callers branch on (a
  duplicate email) into your own error classes, and lets the rest through.

## Changing the tables of a program that is in use

A new release often needs other tables, and the rows have to stay. So it brings a list of steps in SQL,
called migrations, and the database remembers which of them have run. In `16_staged_migrations` you
write the part that runs them. When old and new servers work at the same time, even a new name for
a column takes several steps: that is `17_rename_without_a_break`.

The exercises use no library, so that you see what one does. For your own program:

- With an ORM such as Drizzle or Prisma, take its own tool (Drizzle Kit, Prisma Migrate). It
  compares your schema with the last one and writes the SQL. Read that SQL before it runs: a
  renamed column can look like one that was removed and another that was added.
- With SQL of your own, take a runner for SQL files, such as node-pg-migrate for PostgreSQL, or
  Knex for several databases.
- For one SQLite file that belongs to the program, the function from 16 is enough.

With or without a library:

- Never edit a step that has run somewhere. That database will not run it again. Write a new step.
- Make a copy of the database before a step that removes something.
- SQLite and PostgreSQL can take back a CREATE TABLE in a transaction. MySQL commits at each one.
- Ask how long a step locks the table. In SQLite, ADD COLUMN is quick however many rows there are,
  and DROP COLUMN writes every row again.
- If the program may stand still for some minutes, stop it, change the table and start the new
  version. That is less work than 17.

## Predict, triage and recall

Exercises 01, 09, 10, 14 and 17 have a `PREDICT.md`: write your answers under its questions
before the runner will test them. Exercise 07 has a `TRIAGE.md` with short
pieces of code: say of each whether it is fine, broken, or depends on
something you cannot see. Exercise 09 starts from a ticket: read what people
collected in `evidence.md`, find the cause, then repair it. Exercise 10 is a puzzle: one sentence from the shop,
and the tables are yours to design. Exercise 11 is a change by a colleague
that you review, and exercise 12 grows in three stages. Exercise 13 has no code to fix: its
`FIRST.md` describes a symptom and some checks with their cost, and you choose which to run.
Exercise 14 is another puzzle. Exercise 15 is a page that gets slower every month: the
database itself says which query reads too much. Exercise 16 grows in three stages
again, and in exercise 17 you write a plan that the tests carry out while the servers work. The last two exercises,
`18_recall_order_lines` and `19_recall_chat_history`, each bring back an idea from an earlier chapter
without saying which; their `PREDICT.md` asks you to name it first.

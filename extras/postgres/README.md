# The extra pack postgres

Five exercises on what changes when your database is a server that many programs use at the
same time. They build on 19_databases of the core, which uses SQLite. Set the pack up with
`npm run setup -- postgres`, and start with `npm run watch -- postgres`.

Every test gets a part of its own in the server of this pack and removes it again. If the
server is not running, for example after a restart of the computer, the runner says so. The same
setup command starts it.

This server is set to spare your disk (`fsync = off` and more), which is right only for data that
nobody needs. Never copy these settings to a real database: a power cut can break it for good. If one has
broken this server, or its tests fail with odd errors afterwards, start over with
`npm run setup -- postgres --remove`.

| Exercise          | What it is about                           |
| ----------------- | ------------------------------------------ |
| 01_meter_readings | code for SQLite that moves to Postgres     |
| 02_pickup_codes   | a failed statement in a transaction        |
| 03_practice_rooms | two transactions that are each right alone |
| 04_busy_car_park  | changing a table while others use it       |
| 05_freezer_alarms | finding out why a query is slow            |

Below is what the exercises need. Read a section when an exercise sends you there.

## pg and the pool

The driver is [pg](https://node-postgres.com), also called node-postgres. Every call returns
a promise:

```ts
import { DatabaseError, Pool } from "pg";

const pool = new Pool({ connectionString: "postgres://user:password@localhost:5432/shop" });

const { rowCount } = await pool.query("UPDATE books SET cents = $1 WHERE id = $2", [800, 7]);
const { rows } = await pool.query<{ title: string }>("SELECT title FROM books WHERE id = $1", [7]);

const client = await pool.connect(); // lends you one connection
try {
	await client.query("BEGIN");
	// ... statements with client.query
	await client.query("COMMIT");
} catch (err) {
	await client.query("ROLLBACK").catch(() => {}); // fails too when the connection is broken
	throw err;
} finally {
	client.release(); // gives it back
}
```

- A program makes one pool when it starts and shares it. Each connection is a process in the
  server, so a pool has a limit, `max`, which is 10 if you say nothing. Whoever comes when all
  are in use waits.
- Two calls of `pool.query` may use two different connections. A transaction belongs to one
  connection, so it needs `pool.connect()`, and every statement of it goes through that client.
- `SAVEPOINT name` marks a point in a transaction, and `ROLLBACK TO SAVEPOINT name` goes back only to there.
- A client that nobody releases is lost for the pool. One that goes back in the middle of a
  transaction gives that transaction to its next user. `client.release(true)` closes the
  connection instead of lending it out again.
- The type in `pool.query<Row>` is your promise. Nothing compares it with the rows that arrive.
- An error of the server is a `DatabaseError`. Its `code` has five characters. Those that start
  with 23 mean that a constraint refused the row, and `constraint` says which one (for NOT NULL, `column` says where): `23505` is a
  UNIQUE constraint or a primary key, `23514` a CHECK. The
  [list of codes](https://www.postgresql.org/docs/current/errcodes-appendix.html) has the rest.
- A connection can break while nobody uses it, for example when the server restarts. Then the
  pool emits "error", and without a listener that ends your program: `pool.on("error", log)`.

## What is different from SQLite

|                     | SQLite                             | Postgres                                                                |
| ------------------- | ---------------------------------- | ----------------------------------------------------------------------- |
| Placeholders        | `?`                                | `$1`, `$2`. One number can stand in several places                      |
| Types               | a column takes nearly every value  | a value of the wrong type is an error                                   |
| The new id          | `lastInsertRowid`                  | `INSERT ... RETURNING id` gives back a row, like a SELECT               |
| A list in one value | text that you split                | `text[]`, `bigint[]`. pg turns an array of JavaScript into one and back |
| Is it in a list?    | `id IN (?, ?, ?)`                  | also `id = ANY($1)`, where `$1` is an array                             |
| A failed statement  | the transaction goes on without it | the transaction takes only a rollback, of everything or to a savepoint  |
| Writers             | one at a time                      | many at a time                                                          |

One statement can have at most 65,535 placeholders.

What pg makes of a value:

| Type in Postgres             | In JavaScript | Why                                                                                     |
| ---------------------------- | ------------- | --------------------------------------------------------------------------------------- |
| `int`, `double precision`    | number        |                                                                                         |
| `bigint`, also of `count(*)` | string        | a number is exact only up to 9,007,199,254,740,991                                      |
| `numeric`                    | string        | a number cannot hold every decimal fraction, and `numeric` can                          |
| `timestamptz`                | Date          | a moment. Postgres keeps microseconds, and a Date has only milliseconds                 |
| `date`                       | Date          | midnight of that day in the time zone of your computer. In UTC it can be the day before |

`Number(text)` is fine where you know that the values are small enough. `SELECT born::text` gives
a day as "2026-03-01". `types.setTypeParser` from pg changes what a type becomes, in the whole program.

## Isolation

Transactions run at the same time, and the isolation level says how much they notice of each
other:

- **Read committed** is what you get if you ask for nothing. Each statement sees everything
  that is committed when the statement starts. Two SELECTs in one transaction can differ.
- **Repeatable read**: the whole transaction sees the database as it was at its first
  statement. If somebody else changed a row in between, changing it too is an error.
- **Serializable**: the result has to be one that is also possible when the transactions run
  one after another. If Postgres cannot promise that, it stops one of them with the code
  `40001`. This works only between transactions that all use this level.

`BEGIN ISOLATION LEVEL REPEATABLE READ` asks for a level. An error `40001` can come from any
statement, and from the COMMIT too. It is no fault in your code. Nothing of the transaction is
kept, and what it has read may be old, so it has to run again from the start. The same goes for
`40P01`, a deadlock: two transactions wait for each other, and Postgres stops one of them.

`SELECT ... FOR UPDATE` locks the rows that it returns. Others who want to change or lock them
wait until the transaction ends.

## Changing a busy table

A statement that changes a table takes a lock on it, and holds it until its transaction ends:

| Statement                                 | Reads all rows     | Meanwhile others can |
| ----------------------------------------- | ------------------ | -------------------- |
| `ALTER TABLE ... ADD CHECK (...)`         | yes, to check them | not even read        |
| the same with `NOT VALID` at the end      | no                 | not even read        |
| `ALTER TABLE ... VALIDATE CONSTRAINT ...` | yes, to check them | read and write       |
| `ALTER TABLE ... ADD COLUMN ...`          | mostly not         | not even read        |
| `CREATE INDEX`                            | yes                | read, not write      |
| `CREATE INDEX CONCURRENTLY`               | yes                | read and write       |

- A CHECK that is `NOT VALID` holds for every new and changed row. Only the old rows have
  not been checked, until VALIDATE does it. `pg_constraint` lists the constraints by `conname`, and
  `convalidated` says whether that is done.
- The queue counts too. An `ALTER TABLE` that waits for one long SELECT makes everybody wait
  who comes after it, also those who only want to read.
- The setting `lock_timeout` ends a statement that has waited too long for a lock, with the code
  `55P03`. `SET lock_timeout = '1s'` changes it for the connection, and `SET LOCAL` only until
  the transaction ends.
- `CREATE INDEX CONCURRENTLY` refuses to run in a transaction. If it is stopped halfway, the
  index stays there and is not valid, so it has to be dropped first.

## Stopping a statement

pg does not know the AbortSignal. When your program stops waiting for a statement, or closes its
connection, the server goes on with it, and keeps its locks. To stop it, tell the server, on
another connection, because this one is busy:

```ts
const { rows } = await client.query<{ pid: number }>("SELECT pg_backend_pid() AS pid"); // before the long statement
await pool.query("SELECT pg_cancel_backend($1)", [rows[0]?.pid]);
```

The long statement then fails with the code `57014`. If the connection does nothing at that moment,
nothing happens, and the next statement runs as usual. `pg_terminate_backend` ends the whole connection.
A limit for every statement is easier when you know one: `SET statement_timeout = '5s'`.

## Reading a plan

`EXPLAIN` shows how Postgres wants to run a query. `EXPLAIN ANALYZE` runs it and shows what
happened:

```text
Limit  (cost=0.29..8.31 rows=1 width=12) (actual time=0.020..0.021 rows=1 loops=1)
  ->  Index Scan using books_title on books  (cost=0.29..8.31 rows=1 width=12) (actual time=0.019..0.020 rows=1 loops=1)
        Index Cond: (title = 'Emma'::text)
        Filter: (cents < 1000)
        Rows Removed by Filter: 3
```

- Read it from the inside out: the line that is indented most runs first and hands its rows up.
- The first pair of brackets is the guess, the second is what happened. If the two numbers of
  `rows` are far apart, Postgres decided on a wrong guess.
- `Index Cond` is what the index was asked for. `Filter` is checked afterwards, on every row
  that was read, and `Rows Removed by Filter` counts the rows that were read for nothing.
- `Seq Scan` reads the whole table. For a small table, or when most rows are wanted, that is
  the right thing to do.
- `EXPLAIN ANALYZE` really runs the statement. Put an UPDATE in a transaction that you roll back.

An index holds the values of its columns in order. It cannot help with a value that a query makes from
a column, such as `lower(title) = $1`. It can leave rows out:

```sql
CREATE INDEX books_on_sale ON books (title) WHERE cents < 500;
```

Only a query whose own condition is at least as strict can use it: `cents < 500`, or `cents < 300`. It is
small when few books are on sale.

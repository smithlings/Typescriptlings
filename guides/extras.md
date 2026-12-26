# Extra packs

A pack is a part of the course beside the core. Most need something installed. It is off until the learner
sets it up. The Go and the TypeScript course have the same commands, words and behaviour. Where
this page says `typescriptlings`, the other course has its own name and command.

## The packs

- `postgres`: five exercises for after chapter 19. A move from SQLite, a failed statement in a
  transaction, isolation, changing a busy table, and reading a query plan. It starts a server of its own
  and leaves other databases alone. Tested only with the Postgres 17 programs on Linux.
- `tracing`: three exercises for after chapter 18, with OpenTelemetry. Spans that always end, one trace
  across two services, and what never belongs in a span. It installs a few npm packages and starts nothing.
- `deploy`: three exercises for after chapter 33. Settings and secrets from outside, the difference between
  alive and ready, and a worker that gives its work back when it is stopped. It installs nothing.

`npm run setup -- postgres` shows each step with its command and asks before it does anything.
`npm run setup -- postgres --remove` undoes it.

## Layout

```
extras/<pack>/package.json        dependencies, if any, with a lock file, so the core gets none
extras/<pack>/tsconfig.json       extends the one of the repo, for the editor and the runner
extras/<pack>/README.md           what the exercises need to know
extras/<pack>/exercises/NN_idea/  no chapters
extras/<pack>/solutions/NN_idea/  as in the core: HINTS.md, wrong/, testdata/sound/
extras/<pack>/_kit/               helpers of the tests, and the test at the end of setup
.typescriptlings/extras/<pack>/   progress in the pack, the file `on`, and what setup made
```

A learner writes `postgres/01_meter_readings`. A part of the name, or the path that the shell
completes, works too. In a pack, `.typescriptlings/extras/<pack>/` replaces `.typescriptlings/`
for hints, predictions and stages.

## Commands

Each one goes after `node runner/main.ts`, or after `npm run` with `--` before a name.

| Command                                                                    | What it does                                                                                          |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `extras`                                                                   | lists the packs: name, on or off, what it teaches, what it needs, the download size, the next command |
| `setup <pack>`                                                             | sets the pack up, or starts its service again                                                         |
| `setup <pack> --remove`                                                    | undoes what setup made                                                                                |
| `setup --help`, `setup -h`                                                 | explains the two                                                                                      |
| `watch <pack>`, `list <pack>`                                              | as in the core, for this pack only                                                                    |
| `run <pack>/<exercise>`, `hint <pack>/<exercise>`                          | as in the core                                                                                        |
| `verify <pack>`, `verify <mode> <pack>`, `verify <mode> <pack>/<exercise>` | for authors. The pack does not have to be on                                                          |

A pack that is off does not appear in `watch`, `list`, `run`, `hint`, `drill` or any `verify`
without its name. Naming it gives the command that sets it up:

```
the pack postgres is off. To set it up: npm run setup -- postgres
```

When a pack is on:

- `list` prints the core with its own count as before, and then the pack with a separate count.
- `watch` asks after the last exercise of the core: `The extra pack postgres is on. Go on with it?
  yes or no: `. If nobody can answer, it prints the command instead.
- A part of a name is looked for in the core first, and then in the packs.

## Setup

`extras` shows "on" when setup has come to its end once. Each step prints:

```
Step 2 of 5: the driver
  Why:     what it is for
  Check:   what was found
  Delete:  a folder that goes first, only when there is one
  First:   what typescriptlings does before the command, only when the command needs it
  Command: the exact command, as it runs in the folder of the repo
  Do this now? yes or no:
  Done:    what the same check finds afterwards
```

- If the check finds that the step is done, there is no command and no question.
- A command without a `First:` line works when pasted. With one, it needs what typescriptlings does before it: for
  `initdb` the file with the password, for `docker run` the variable `POSTGRES_PASSWORD`.
- `yes` and `y` are yes, `no` and `n` are no, in any case. Anything else, an empty line too, asks again.
- `no` and Ctrl+C stop the setup, also while a command runs. What earlier steps did stays, and the
  pack is not on. The exit code is 0. If no step has done anything, it says `Nothing was done`.
- If the input is not a terminal (a pipe, a file, the null device), nothing happens at all, not even
  a check. The message goes to stderr, and the exit code is 1. There is no flag that says yes.
- If the input ends at a question, this step is not done, and the exit code is 1.
- After a command, the check runs again. If it still fails, setup stops with an error.
- An error that names its own way out, such as `--remove`, does not also say "To try again".
- Setup never runs sudo and never installs a program on the system. It prints that command, asks
  `Is it installed, and shall I look again?`, and repeats the check after a yes.
- `npm ci` runs with `--ignore-scripts`, so no script of a package runs.
- Setup and `--remove` never write or delete through a link. If any part of a path between the folder of the repo and the
  target is one, such as `.typescriptlings`, `extras` or `node_modules`, they refuse before they do anything. All writes and
  deletes of the packs go through `runner/files.ts`.
- The last step is a real test. It installs nothing, so it has no question.
- Running it again repeats the checks and goes on where something is missing. That is also how a service
  is started after a restart of the computer.

`--remove` prints each command, what it deletes and what it leaves alone, and then asks once. After
the yes it proves again what it is about to stop, because things may have changed. It deletes the
`node_modules` of the pack too. It leaves alone: programs, images, the cache of npm, the learner's code
and progress. Without a terminal it does nothing. When there is nothing to remove, it says so.

## When the service does not answer

No exercise may look wrong because a server is not running:

- `run` and `watch` look before they check the types and start the tests. They print `NOT RUN`, what is
  missing and the command, and no hint. `run` exits with 1. `watch` goes on by itself when the service
  is back. `list` shows `not run  postgres/01_meter_readings (postgres is not ready)`.
- The questions in PREDICT.md come first, because they need no server.
- The tests look too, for a learner who runs them without the runner, and for a server that stops in between.
  They print one line that starts with `typescriptlings: not run: `, and no test runs. The runner takes
  that for `NOT RUN`. After a failed run it also looks at the server once more, before it says that a test failed.
- `verify` modes that run tests print `skipped, needs ...` and `Nothing was checked.`, and exit with 0. `done`,
  `hints`, `headers` and `paths` only read files and always run. `verify shipped` and `verify wrong` do not count a
  test that did not run as one that failed.

## The pack postgres

| Step | Programs on the computer                                     | Container                                          |
| ---- | ------------------------------------------------------------ | -------------------------------------------------- |
| 1    | finds `initdb`, `pg_ctl` and `postgres`, version 15 or later | finds `docker` or `podman`, for which `info` works |
| 2    | installs the driver in `extras/postgres/node_modules`        | the same                                           |
| 3    | `initdb` in `.typescriptlings/extras/postgres/server/data`   | pulls `docker.io/library/postgres:17-alpine`       |
| 4    | `pg_ctl start`                                               | `docker run`, or `docker start` later              |
| 5    | the real test                                                | the same                                           |

With both, step 1 asks for 1 or 2. **The container way is untested**: only the order of its commands
has been checked, with a script in place of Docker. Setup says so too. It cannot work with a Docker on another computer
(`DOCKER_HOST`), because the port is then over there.

Programs count only when `initdb`, `pg_ctl`, `postgres` and `psql` are in one folder. Step 1 names what it
found and cannot use, for example `Postgres 14.9 is in ..., and the pack needs version 15 or later`, and gives
https://www.postgresql.org/download/.

`server/server.json` says where the server is. The tests look for it from their own folder upwards. It has
`way` (`programs` or `container`), `port`, `user` and `password`, and `programs` (a folder) or `tool` and
`container` (a name). Only the learner can read it.

Step 3 makes the folder as `unfinished-<random>` next to `server`, puts `server.json` in last, and
renames it to `server`. So `server` is always complete, and two setups at once do not disturb each other: the
slower one deletes its own folder and uses the other. After Ctrl+C the unfinished folder is deleted.
`--remove` deletes those that a killed setup has left.

If `server` is there and its `server.json` cannot be read, step 3 names the folder under `Delete:` and
replaces it after a yes, never before.

### Nothing is stopped or deleted unless it is ours

A port, a file and a process number prove nothing. Each can belong to somebody else by now. The proofs are in
`runner/ours.ts`:

- **A server is ours** when it takes our password and runs on our data folder. To find that out, typescriptlings
  makes an empty file with a random name in our data folder and asks the server for it (`pg_stat_file`). Only a server
  on this very folder sees it. The path in `data_directory` proves nothing and is only for the message: after a rename
  the server goes on naming the old path, and a copy of the repo can be there by now. If the login or the question
  fails, or `psql` is missing, the server is not ours.
- **Tests that are started by hand** check a server from the programs in the same way. For a container they check
  only the password. The runner looks at the labels too.
- **`pg_ctl stop` runs only** for a server that is ours at that moment, and only when the number in
  `postmaster.pid` is its process. `pg_ctl` sends a signal to that number and checks nothing. The proof: the
  process that answers our login is a child of it (`pg_backend_pid()`, then `ps -o ppid=`). Windows has no `ps`, so
  there the start time and the name of the program have to match. That is untested.
- **Without a readable `server.json`** there is no proof, so `pg_ctl stop` never runs.
- **Our folder is deleted** only when no server can be running on it. That is so when `postmaster.pid` is
  missing, names the folder of another copy whose `postmaster.pid` has the same number, or has the number of no
  process or of a program that is not Postgres. Otherwise nothing is stopped or deleted, and the learner gets one
  command, `rm` for this `postmaster.pid`. No other program notices that. A server on this folder ends by itself
  within two minutes (measured with Postgres 17: 11 to 95 seconds). After that, `--remove` works.
- If `server` is a link, it stays, and so do what it leads to and the server there. This is looked at first, and the
  message says how to stop that server.
- **A container is ours** when it has the name in `server.json` and two labels: `typescriptlings.pack=postgres`
  and `typescriptlings.folder=<the full path of .typescriptlings/extras/postgres>`. The name is
  `typescriptlings-postgres-` and 12 random digits (0 to 9, a to f). Any other container is left alone. If Docker does
  not answer, nothing is removed, because the container would be forgotten.
- **A copied repo** has the same `server.json`. The folder and the label tell the two apart, so the copy never
  uses or stops the server of the original.

If an old `postmaster.pid` has the number of a running program, Postgres refuses to start. Step 4 then names
that program and `--remove`, which works in this case. If the program is our own server and it only hangs, `--remove`
changes nothing, and setup finds it again when it goes on. When the start fails for another reason, such as databases that a power
cut has broken, or a container whose port is taken, the message names `--remove` as well. A new port is saved only when a server
has started on it.

Other rules:

- The port is the first free one from 54429 on. The Go course begins at 54329, so the two packs rarely meet. If
  somebody has taken it when the server should start, step 4 chooses the next one, shows the new command and
  asks again. The server listens on 127.0.0.1 and has no socket. The password is random.
- Environment variables that start with `PG` are not passed on. The driver and the programs would read them.
- One round of all tests should write little, because learners have old disks too. Making a database writes
  about 15 MB, so each test process takes the first database `exercise_<n>` whose lock (`pg_try_advisory_lock`) is
  free, and makes it only if it is not there. It stays for the next run. Each test has a schema `test_<random>` in
  it, chosen with `search_path`. At the end of a test, its other connections are ended and the schema is dropped. A
  schema in a free database is left from a killed test and is dropped at the next start. A database above 30 MB is
  made anew. A large table is filled once for all tests of an exercise.
- The server gets settings for throwaway data: `fsync`, `synchronous_commit`, `full_page_writes`, `wal_init_zero` and
  `autovacuum` off, `wal_level = minimal`, `max_wal_senders = 0`, `max_wal_size = 64MB`, `min_wal_size = 32MB`,
  `checkpoint_timeout = 30min`. **Never use them for a real database**: a power cut can break it for good. Setup,
  `postgresql.conf` and the README of the pack say so.

The driver is [pg](https://node-postgres.com) (MIT, maintained). Rejected:
[PGlite](https://pglite.dev), which needs no server. It has a single connection, and here two have to
wait for each other.

## The pack tracing

| Step | What it does                                              |
| ---- | --------------------------------------------------------- |
| 1    | installs the packages in `extras/tracing/node_modules`    |
| 2    | the real test: two spans and a header, all in one process |

It has no service, so nothing has to be started again, and `NOT RUN` appears only when the packages are missing.
The spans stay in memory, with the exporter of the SDK. Nothing is sent anywhere, and nothing is instrumented by itself.
CI runs all its tests.

The packages are the API and the SDK of [OpenTelemetry](https://github.com/open-telemetry/opentelemetry-js) (Apache-2.0,
maintained). `@opentelemetry/sdk-trace` is the SDK of version 3. `sdk-trace-base` and `sdk-trace-node` have stayed at
version 2 and do not take the current API.

## The pack deploy

It installs nothing. Its setup says so, has no question and only one step, the real test: a program starts, gets SIGTERM, cleans up and ends. Nothing
is ever missing, and `--remove` only turns the pack off. CI runs all its tests.

The exercises are about what a program has to do in a container, and prove it without one: with functions, a server on
127.0.0.1, and one real process for each of the first and the third exercise. Windows cannot send SIGTERM, so there the test that needs it
is skipped. **The Dockerfile in the README of the pack was never built.** Whoever has Docker should
build it, start it, stop it with `docker stop` and look at the exit code before this sentence goes away.

They overlap with 24_architecture/02_config_at_startup, 18_http_server/06_graceful_shutdown and
33_on_your_own/02_ready_to_run. New are a secret that comes from a file and appears in no error, readiness apart from
liveness, and a worker that gives jobs back.

## Adding a pack

Add the pack to the list in `runner/packs.ts`, with functions for setup, removal and "what is missing"
(`Pack` in `runner/pack.ts`), and the folder `extras/<pack>`. A pack that needs only packages of npm gets the
three from `libraryPack` in `runner/npm.ts`, as in `runner/tracing.ts`. For its exercises,
[writing-exercises.md](writing-exercises.md) holds, with three differences:

- Their helpers are in `extras/<pack>/_kit`, and they import nothing from `runner/`.
- `verify wrong` and `verify sound` link the `node_modules` of the pack into their copies. `verify compare`
  does not yet, because no exercise of a pack has a `compare/`.
- `verify judgement` checks the documents of a pack, and not whether each cue has enough exercises.

Then:

```
node runner/main.ts verify solutions postgres
node runner/main.ts verify paths postgres
```

A text in a pack may name exercises of the core. `verify paths` without a pack does not read the packs, so run it
for each pack after you renumber a chapter.

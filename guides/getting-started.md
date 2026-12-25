# Getting started

From a computer without Node to your first solved exercise, and what to do when something goes
wrong. You type the commands in a terminal: "Terminal" on Linux and macOS, "Git Bash" on Windows,
which comes with git.

The commands were run on Linux (Debian 13) with an empty home folder, except those that install or
remove a program on the system. **Nobody has tried this version on macOS or Windows yet.** The steps
for those two come from the official pages linked below.

## 1. What you need

Two programs. These commands show whether you have them, with the answers from our computer:

```
$ git --version
git version 2.47.3
$ node --version
v26.15.1
```

Another number for git is fine. For Node, the first number has to be 26 or higher. `command not
found` means that the program is missing.

- **git** brings the course to your computer, and later its updates.
- **Node** runs your code and the tests. It also brings `npm`, which gets everything else.

You also need about 600 MB of free disk space, and the internet for the installation. After that, the
exercises work without it.

### Linux

On Debian and Ubuntu, this installs git, and curl for the next step:

```
sudo apt install git curl
```

On other systems the packages have the same names. The Node in such a package list is often too old, so
take it from [nodejs.org/en/download](https://nodejs.org/en/download). Choose version 26, Linux, "nvm" and
"npm" there, and the page shows the commands. nvm is a small program that installs Node into your home
folder. In December 2026 the commands were these:

```
touch ~/.bashrc
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.42.0/install.sh | bash
. "$HOME/.nvm/nvm.sh"
nvm install 26
```

The first line is ours. `~/.bashrc` is a file that each new terminal reads, and nvm writes into it how to
find Node. `touch` makes the file if there is none. Without it, only this one terminal would find Node.

Then run `node --version` again, and once more in a new terminal.

### macOS

For git, run this, and say yes in the window that opens:

```
xcode-select --install
```

For Node, take the installer from [nodejs.org/en/download](https://nodejs.org/en/download). If you prefer
nvm, use the commands above, but with `touch ~/.zshrc` as the first line: the terminal of macOS reads that file.

### Windows

1. Install [Git for Windows](https://git-scm.com/install/windows). It brings Git Bash.
2. Install Node 26 with the Windows Installer (`.msi`) from
   [nodejs.org/en/download](https://nodejs.org/en/download).
3. Close all terminals and your editor, open Git Bash, and run the two commands from above.

Or use Linux inside Windows, with [WSL](https://learn.microsoft.com/en-us/windows/wsl/install). Then the
steps for Linux hold.

## 2. Get the course

```
git clone https://github.com/smithlings/typescriptlings
cd typescriptlings
npm install
npm run watch
```

`git clone` makes a folder `typescriptlings` in the folder where you are. `cd` goes into it. All commands
of the course run in this folder.

`npm install` gets the type checker and the libraries of later chapters. It puts them into the folder
`node_modules` here and nowhere else. That was 172 MB and took 6 seconds with a fast connection. It ends like this:

```
added 18 packages, and audited 19 packages in 5s
```

It may also offer a new version of npm. You do not need it. We have only tried npm, not pnpm, yarn or Bun.

## 3. Your first exercise

`watch` clears the screen and shows this:

```
Exercise 1 of 395. Edit exercises/01_basics/01_hello/

✗ 01_basics/01_hello does not type-check:

exercises/01_basics/01_hello/greeting.ts:18:23 - error TS6133: 'name' is declared but its value is never read.

18 export function greet(name: string): string {
                         ~~~~


Found 1 error in exercises/01_basics/01_hello/greeting.ts:18

Stuck? npm run hint -- 01_basics/01_hello (0 of 2 shown)

Watching for changes. Ctrl+C to quit.
```

This is right: every exercise begins broken. The first line names the folder. The message says what is
wrong, and `greeting.ts:18:23` is the file, the line and the column.

1. Leave `watch` running. Open the folder `typescriptlings` in your editor, and in it
   `exercises/01_basics/01_hello/greeting.ts`. The file next to it, `greeting.test.ts`, is the test. Read
   it, but do not change it. If you have no editor for code yet,
   [Visual Studio Code](https://code.visualstudio.com) knows TypeScript without an extension.
2. Read the comment at the top of `greeting.ts`. It explains the idea and says after "Done when" what your
   code has to do.
3. `name` is never used, because a text in double quotes stays as it is. The comment says which quotes fill
   in `${name}`. They are called backticks, and you can
   copy one from the comment. Change the last line of the function and save:

   ```ts
   return `Hello, ${name}!`;
   ```

4. `watch` sees that and checks again. Now it says:

   ```
   ✓ 01_basics/01_hello type-checks and passes its tests.
     Delete the "// I AM NOT DONE" line to move on.
   ```

   Delete that line at the top of `greeting.ts` and save. `watch` goes on to the next exercise.

When you are stuck, open a second terminal, go to the same folder with `cd`, and
run the `hint` command from the screen.
It shows one more hint each time. The answers are in `solutions/`, under the same path. They are most
useful after you have your own.

Some exercises first ask you to write something down. They say `predict before you run` and name the
questions. Open the file `PREDICT.md` in the folder of the exercise, write under each question, and
`yes` under the last one. When the exercise is solved, `watch` shows our answers next to yours and waits
for Enter, unless you have seen them already. That also holds for an exercise that you solved while
`watch` was not running. To read them again: `npm run run -- 01_basics/03`, here for the third exercise.

## 4. Which program says what

Several programs work together each time you save:

```
you save a file
      |
the runner sees it       (npm run watch)
      |
TypeScript reads it      do the types fit?        if not: "does not type-check"
      |
Node runs the test       is the result right?     if not: "a test failed"
      |
the runner looks for     // I AM NOT DONE         if it is there: "Delete the ... line"
      |
the next exercise
```

TypeScript reads your code without running it. A message with `error TS` and a number comes from there, as
in the first exercise.

A failed test comes from Node. Here the comma is missing in the greeting:

```
✗ 01_basics/01_hello type-checks, but a test failed:

✖ greet puts the name into the greeting
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  + actual - expected

  + 'Hello Ada!'
  - 'Hello, Ada!'
          ^
```

`+` is what your code gave, and `-` is what the test wants.

### Look at a value

When you do not know what a value is, print it. Put a line like this into the function, before its
`return`, and save:

```ts
console.log("name is", name);
```

When a test fails, the runner shows what your code has printed above the results:

```
✗ 01_basics/01_hello type-checks, but a test failed:

name is Ada
✖ greet puts the name into the greeting
```

It shows nothing of it while the types do not fit, because then nothing has run, and nothing when all
tests pass. Take the line out again at the end.

### Which tool is for what

You install only the first two of these yourself:

| What                                                                | What for                                                  | Who needs it                                   |
| ------------------------------------------------------------------- | --------------------------------------------------------- | ---------------------------------------------- |
| git                                                                 | gets the course and its updates                           | everybody                                      |
| Node, with npm                                                      | runs the code and the tests, brings a database (SQLite)   | everybody                                      |
| TypeScript                                                          | checks the types                                          | everybody, from `npm install`                  |
| arktype, zod, Hono, TypeBox, fast-check, GraphQL, Connect, Protobuf | libraries that single chapters teach                      | you, from chapter 18 on, from `npm install`    |
| Biome                                                               | formats code and finds bad habits (a linter)              | one exercise, 29_tooling/03, and authors       |
| lefthook                                                            | runs checks when an author makes a commit                 | authors. It does nothing until they turn it on |
| Bun, a browser                                                      | two other places where TypeScript runs                    | nobody. One guide tells you about them         |
| Postgres                                                            | the database of an [extra pack](../README.md#extra-packs) | nobody. The pack is off until you set it up    |

## 5. Stop, and go on another day

Stop `watch` with Ctrl+C. Your work is in the files, so nothing is lost. To go on, open a terminal, go to
the folder with `cd typescriptlings`, and run `npm run watch` again. It begins at the first exercise that is
not done. `npm run list` shows all of them. It tests only those from which you have deleted the line
`// I AM NOT DONE`, because the others cannot be done. Near the end of the course this takes some minutes,
and it counts while it works. Ctrl+C stops it, and then it leaves out those that it has not tested.

## 6. Choose another exercise

`watch` keeps the order. With `run` you can take any exercise you like, for example when you know the
basics already and want to begin with chapter 10:

```
npm run run -- 10_errors/01
```

The two dashes belong there. They tell npm that the rest is for the course. `run` checks once. Run it again
after each change. `watch` still begins at the first exercise that is not done.

A later exercise uses what the chapters before it have taught. The table in the [README](../README.md#chapters)
says what each one is about.

## 7. Get updates

The course changes often. Before you start for the day:

```
git pull --rebase --autostash
npm install
```

Your changed files are put aside, the new version comes in, and your files come back. `npm install`
gets new versions of the libraries. If git reports a conflict, solve that first, as shown below. This also works when
you have made commits of your own, and when an exercise that you solved has a new number. Its hints and
predictions are not taken along. An exercise that you solved can be open again, because its test asks for
more now.

### When git says CONFLICT

An exercise that you solved was changed in the same lines. Git says `Merge conflict in` or `resulted in
conflicts`, and `git status` lists the files as `both modified`. This keeps your version, here for the first exercise:

```
git checkout --theirs -- exercises/01_basics/01_hello/greeting.ts
git add exercises
```

(In this moment, git calls your version "theirs".) Do the first line for each file. What comes last
depends on what git said:

- `Your changes are safe in the stash`: run `git restore --staged .` and then `git stash drop`. The second
  command deletes the copy that git had put aside, so look first whether your files are there.
- `could not apply`, and the name of your commit: run `GIT_EDITOR=true git rebase --continue`. The first word
  keeps git from opening an editor. `git rebase --abort` goes back to where you were before the pull.

Now you have your old answer and perhaps a new test. If the exercise fails, it asks for something new. This
prints the new file as we ship it, with the new text at the top:

```
git show origin/HEAD:exercises/01_basics/01_hello/greeting.ts
```

Copy into your file what is missing there. Or begin this exercise again, see 9.

## 8. Keep your answers in git

You do not have to. If you want to have a history of your answers, tell git once who you are, in this
folder:

```
git config user.name "Ida"
git config user.email "ida@example.com"
```

Then, whenever you like:

```
git add exercises
git commit -m "chapter 1 done"
```

The commits stay on your computer. You cannot push them to our repository. To keep them online too, make a
[fork](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks/fork-a-repo)
on GitHub.

## 9. Start again

**One exercise.** Two commands, and nothing brings back what they delete. Copy your files to another place
first if you want to keep them.

```
git checkout origin/HEAD -- exercises/01_basics/01_hello
```

This **deletes your answer** and brings back the files as they were at your last `git pull`. (If you had
committed your answer, it is still in your history.) Files that you added to the exercise yourself stay.

```
rm -r .typescriptlings/*/01_basics/01_hello*
```

This **deletes what the runner remembers about this exercise**: which hints you have seen, the first answers
that you wrote down, and copies of your code after each stage. If there is nothing yet, you see `No such
file or directory`, or `no matches found` on macOS, and that is fine. Type the name of the exercise with care: `rm` does not ask.

**All of them.** Give the folder another name and get the course again. Your old answers stay in the old
folder.

```
cd ..
mv typescriptlings typescriptlings-old
git clone https://github.com/smithlings/typescriptlings
cd typescriptlings
npm install
```

## 10. When something goes wrong

| You see                                                | What it means                                                                                                                                                                            |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `node: command not found`                              | Node is not installed, or the terminal does not find it. Open a new terminal. If that does not help, do the step for your system in 1 again. With nvm, begin with the `touch` line there |
| `Unsupported engine`, or `This needs Node 26 or later` | Your Node is too old. Look at `node --version`. With nvm: `nvm install 26`                                                                                                               |
| `The packages of the course are not installed`         | Run `npm install` in the folder `typescriptlings`                                                                                                                                        |
| `Could not read package.json`                          | You are in another folder. Go to the folder `typescriptlings` with `cd`                                                                                                                  |
| `Missing script`                                       | A command is misspelled, such as `npm run wacht`                                                                                                                                         |
| `no exercise is called`, or `fits 6 exercises`         | The name after `run` or `hint` is wrong or too short. `npm run list` shows all names                                                                                                     |
| `The tests did not finish within 60 s`                 | Your code waits for ever, or the computer is slow. For a slow one: `TYPESCRIPTLINGS_TIMEOUT=300 npm run watch`                                                                           |
| `is not done`, or a red cross                          | Nothing is broken. The exercise is not solved yet                                                                                                                                        |
| red lines in the editor under `exercises/`             | The exercises are broken until you solve them. Trust `watch` and not the number of red lines                                                                                             |

If an exercise seems wrong, it may be. Tell us in an
[issue](https://github.com/smithlings/typescriptlings/issues), with the name of the exercise and what you
saw.

## 11. A program of your own

Nearly all exercises are functions that a test calls, not programs that you can start. The first real
program of your own comes in `10_errors/11_first_own_program`. To try something of
your own, make a folder `own` in `typescriptlings`, and in it a file `plants.ts`:

```ts
const plants: string[] = ["fern", "ivy"];
console.log(`I have ${plants.length} plants.`);
```

`node own/plants.ts` starts it. Node does not look at the types. For that, put this into
`own/tsconfig.json`:

```json
{ "extends": "../tsconfig.json", "include": ["."] }
```

`npx tsc -p own` then checks the folder. It prints nothing when all is well.

For a program outside this folder, see [After the course](../README.md#after-the-course) in the README.

## 12. Take it off your computer

If you set up an extra pack, undo that first: `npm run setup -- postgres --remove`. Then delete the
folder `typescriptlings`, and your answers and all libraries with it. npm keeps a copy of what it
has downloaded, for all programs on the computer. `npm cache clean --force` deletes that copy.

If you installed Node with nvm and need neither any more, [nvm's page](https://github.com/nvm-sh/nvm#uninstalling--removal)
says how to remove both.

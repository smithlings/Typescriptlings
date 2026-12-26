# Your first own program

Until now a file was waiting for you each time, with a gap in it. Here nothing is waiting. You make a
folder, you write a program, and at the end it does something for you: it tells you where your
money went.

It is small, about 20 to 40 lines. You know everything it needs from the first ten chapters, except
how a program talks to the terminal. That comes in the steps below.

## The program

You write down what you spend, one line for each time, in a text file such as `march.txt`:

```
12.50 food
3.20 coffee
48 train

4.80 coffee
22.00 birthday present
```

You start your program with the name of the file, and it adds up:

```
$ node spent.ts march.txt
48.00 train
22.00 birthday present
12.50 food
8.00 coffee
90.50 total
```

Each line has an amount, a space, and what it was for. Everything after that space is one name, also
when it has several words. An amount has digits, and maybe a dot with one or two more: `48`, `3.2`,
`12.50`. A minus in front is money that came back: `-3.20 shoes`. Empty lines do not count, and neither do
spaces at the two ends of a line.

## Step by step

Look at the result after each step. It is your program, so try things.

1. Open a terminal in the folder that `typescriptlings` is in, not in `typescriptlings` itself. Make a folder there and go
   into it:

   ```
   mkdir spent
   cd spent
   ```

2. Open this folder in your editor. Make a file `march.txt` with the lines from above, or with your
   own, and a file `package.json` with this:

   ```json
   { "type": "module", "main": "spent.ts" }
   ```

   Node reads it. `type` says that your files use `import`, and `main` says which file the program begins with.

3. Make a file `spent.ts`. Begin with three lines and nothing more:

   ```ts
   import { readFileSync } from "node:fs";

   const file = process.argv[2];
   console.log("the file is", file);
   ```

   Start it with `node spent.ts march.txt`. `process.argv` is a list of what stands on the command
   line. The first two are Node and your file, so yours begin at 2. What does it say when you leave
   `march.txt` out?

4. Now tell the course where your program is. `pwd` prints the path of your folder (in Git Bash on Windows,
   `pwd -W`). Write it into the file `WHERE` next to this text, in place of the two lines there. From now
   on, `watch` starts your program each time you save, with lists of its own, and shows what is still
   missing. It never reads your code, so the files and the names are yours. It does not check your types either.

5. `readFileSync(file, "utf8")` returns the text of the file. Print it. In step 3 you saw that
   `file` can be missing. Decide what your program says then.

6. Now the work: go through the lines, take each one apart, add up, sort, print. Print something
   after each of these, and take it out again when it is right.

7. Last, the things that go wrong. A program tells its reason with `console.error`. That goes to the
   terminal as well, but not into the result. And it says that it has failed with a number, the exit code, which other programs read:

   ```ts
   console.error("line 3 has no amount");
   process.exitCode = 1;
   ```

   Without that number, or with 0, all went well. In a terminal, `echo $?` right after your program shows it.

## Done when

Done when: `node FOLDER FILE` prints one line for each name, the largest sum first, and the total last. For
an empty file that is only `0.00 total`.

- Every sum is exact to the cent and has two digits after the dot. A sum of nothing is `0.00`, not `-0.00`.
  Which of two equal sums comes first does not matter.
- When something is wrong, the program prints a reason for a person to stderr (that is where `console.error`
  writes) and nothing else, and the exit code is not 0. That is so when
  - no file was named, or more than one,
  - the file does not exist. The reason has its name,
  - a line cannot be read, such as `12,50 food`, `12.345 food`, `1e3 food`, `food` or `4.80`. The reason has the number of the line,
    where the first line of the file is 1 and empty lines count.

## When it works

Use it for a week. You will soon want something that it cannot do, and then you know what to build next.

Your editor may show a red line under `node:fs` or `process`. Your program runs all the same, but the
editor does not know the types of Node in this folder. If you want them, and a check of your types too, run
`npm install --save-dev typescript @types/node`, make a file `tsconfig.json` with this, and run `npx tsc`:

```json
{
	"compilerOptions": {
		"strict": true,
		"noUncheckedIndexedAccess": true,
		"noEmit": true,
		"target": "esnext",
		"module": "nodenext",
		"types": ["node"],
		"allowImportingTsExtensions": true
	}
}
```

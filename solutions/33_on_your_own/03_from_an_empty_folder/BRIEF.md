# From an empty folder

This exercise gives you no code. You make a folder, choose the files and the names, and build a
program from nothing. A test then runs your program and looks at what it prints. It never looks at
your code.

## The program

Some people share a flat and cook for each other. Their recipes are text files in a folder named
`recipes`. Each recipe is for a different number of people, and nobody likes to work out in the shop
how much flour three of them need. You write the program that does it. Call it what you like. Here
it is in the folder `~/cook`:

```
$ cat recipes/pancakes.txt
Pancakes
serves 4

500 g flour
1 l milk
4 eggs
salt

Mix everything and let it rest.
Fry one spoonful at a time.

$ node ~/cook list
pancakes   Pancakes
tomato     Tomato soup

$ node ~/cook show pancakes 6
Pancakes
750 g flour
1500 ml milk
6 eggs
salt

Mix everything and let it rest.
Fry one spoonful at a time.

$ node ~/cook shop pancakes:6 tomato:3
750 g flour
1500 ml milk
6 eggs
salt
1200 g tomatoes
1.5 onions
```

- `list` prints one line for each recipe: its name, which is the name of the file without `.txt`, and
  its title. How the line looks is up to you.
- `show NAME PEOPLE` prints the title, the ingredients for so many people, one per line, and the steps,
  just as they stand in the file.
- `shop NAME:PEOPLE ...` takes one recipe or more and prints what to buy for all of them together, one
  ingredient per line. The order of the lines is up to you.

The program reads `recipes` in the folder in which it is started, and it changes no files. Another
folder may have other recipes.

## A recipe file

- The first line is the title, and the second is `serves N`, for how many people the amounts are.
- After an empty line come the ingredients, one per line, at least one, up to the next empty line.
- What follows, if anything, are the steps. They can be any text, also with spaces in front and more
  empty lines.

An ingredient has one of these forms, with one space between the parts:

| Form                                                                | Example        |
| ------------------------------------------------------------------- | -------------- |
| `AMOUNT UNIT NAME`, with the unit `g`, `kg`, `ml` or `l`            | `0.5 kg flour` |
| `AMOUNT NAME`, for things that you count                            | `4 eggs`       |
| `NAME`, which begins with a letter, for things that nobody measures | `salt`, `öl`   |

`AMOUNT` is written as `90`, `0.5` or `12.25`, with at most two digits after the dot, from 0.01 to
10000. `N` and `PEOPLE` are whole numbers from 1 to 100, without a 0 in front. People write these
files in any editor, so a line may end in `\n` or in `\r\n`, and the last one may have no end. The `\r`
is part of the end, not of the line.

## Where to start

1. Make a folder outside this repo. In it, run `git init`, write a `.gitignore` with the line
   `node_modules/`, and run `npm init`.
2. Run `npm install --save-dev typescript @types/node`. That is the compiler, and the types of Node.
   Only you need them, not the finished program.
3. Read your `package.json`. `main` names the file that `node FOLDER` starts, such as `main.ts`. Does
   `type` say what you want?
4. Write a `tsconfig.json` in which you can give a reason for each line.
   16_compiler_config/README.md has the reasons for ours.
5. Write the path of your folder into `WHERE`, in place of the two lines there. Now
   `npm run run -- 33_on_your_own/03_from_an_empty_folder` tests your program, and `watch` does it
   each time you save.
6. Get the smallest useful thing to work, commit it, and take the next.

You may use packages, and you do not need any. Write tests of your own as well, and make one command
that runs the type check and the tests. The test here only sees the outside, and it cannot tell you
which function is wrong. It does not check your types either.

It is bigger than the other exercises, so do not plan to finish it in one go. When it works, show
the code to somebody who writes TypeScript. That is the one thing no test here can do.

## Done when

Done when: the program does what stands above, and

- `show` and `shop` print an ingredient in one of the three forms. Weights are in `g`, and volumes in
  `ml`.
- An amount has at most two digits after the dot. It is never 0, and it is less than 0.01 away from
  the exact amount, also when many recipes are added up.
- In `shop`, an ingredient that is in several recipes has one line. Grams and kilograms go together,
  and so do millilitres and litres. The same name counted, weighed or without an amount is something
  else and has a line of its own.
- When it cannot do what it was asked, it prints the reason to stderr and nothing to stdout, and exits
  with a code other than 0. The reason is a sentence for a person, not a stack trace. That is so for
  - a command that does not exist, or none, or one with too few or too many arguments,
  - a number of people in another form or out of range, such as `0`, `03`, `2.5`, `101` or `two`,
  - a recipe that is not in `recipes`, with its name in the reason. `../diary` is not in `recipes`,
    even if there is such a file,
  - a folder without `recipes`.
- When a recipe has a line that it cannot read, such as `1/2 lemon`, every command that reads the
  recipe refuses, as above. The reason has the name of the file and the number of the line, where the title is
  line 1. `list` reads all recipes.
- A recipe without ingredients, or without the empty line in front of them, is refused in the same way.
  There the name of the file is enough.
- When it can, it exits with 0. A file in `recipes` that does not end in `.txt` is no recipe.

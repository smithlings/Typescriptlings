# About typescriptlings

The course checks what a test can check: syntax, a small part of the platform, and some of
TypeScript's idioms. It does not teach most of what makes someone good at the job, and it
cannot grade taste, API design, or debugging something that only breaks under real load. The
judgement chapters (24 to 29) try to get a little closer, and so do the triage, review and
first-move exercises from chapter 05 on.

A finished chapter in `list` means that the tests passed, not that you can use the idea on a
problem nobody wrote an exercise for.

## Not included

- Setting up an editor. Any editor for code will do.
- Type puzzles for their own sake.
  [type-challenges](https://github.com/type-challenges/type-challenges) does that well.
  30_type_level has a few types that rule out a mistake, such as an order that cannot be sent
  before it is paid, and asks when a plain type is the better choice.
- Front-end frameworks, the DOM and bundlers.
  [How your code runs](how-your-code-runs.md) says how the browser and Bun differ from Node.
- A guided course. Use the
  [TypeScript handbook](https://www.typescriptlang.org/docs/handbook/intro.html) or a book
  alongside.

## After the course

In `10_errors/11_first_own_program` you make a small program with help at each step. The last
exercise, `33_on_your_own/03_from_an_empty_folder`, says only what a program has to do. You
make the folder, the files and the names. Take an evening or two for it.

After that, write a small program that you would use yourself. Write down in one sentence what
it has to do, then:

- `git init`, and a `.gitignore` with `node_modules/` in it before the first commit.
- `npm init`, then `npm install --save-dev typescript @types/node`. Read the `package.json`:
  does `"type"` say what you want?
- A `tsconfig.json` in which you can give a reason for each line.
  [16_compiler_config](../exercises/16_compiler_config/README.md) has the reasons for ours. Its
  `include` names our folders, so write your own.
- A first test, before the program can do much. See it fail once.
- One command that runs the type check and the tests, and a commit each time it passes.

You will get stuck on something that no exercise had. The course could not give you that part.

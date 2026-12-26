# First move: Money is not Money

A message from a colleague in the office next door. `@till/money` and `@till/invoice` are two
packages of your company. The first has the class `Money`, and the second writes invoices and
takes amounts as `Money`. Her program uses both, and she makes the amounts herself.

> Since I took the new version of `@till/invoice` yesterday, nothing compiles. I changed no code. At
> `invoice.add(total)` it says: "Argument of type 'Money' is not assignable to parameter of type 'Money'.
> Property '#cents' in type 'Money' refers to a different member that cannot be accessed from within
> type 'Money'." The same name on both sides! I think the compiler is confused. I will write
> `total as never` there, 31 places, and then it is quiet. You know the packages. Is that all right?

She has an hour before she wants to go live, and she can send you whatever you ask for.

You can run any of these checks. They do not cost the same, and one check can decide what the
next one is worth.

Checks:

a. Delete `node_modules`, install everything again, and compile. (10 minutes)
b. Compare the class `Money` in the newest version of `@till/money` with the one from last month, line by line. (15 minutes)
c. Let her write the 31 casts, and run the program with a real invoice. (45 minutes)
d. List every copy of `@till/money` in her project, and who asked for it, with `npm ls @till/money`. (1 minute)
e. Compile on the command line instead of in the editor, with the TypeScript version of the project. (2 minutes)

Causes:

1. The editor uses an old TypeScript, or remembers an old state of the files.
2. Something was damaged while the new version was installed.
3. The newest `Money` has other fields or methods than the one before.
4. There are two copies of `Money` in the program.
5. The compiler compares classes by their name and mixes them up.

Before each move, write what you expect to see. Then write the letter of one check, and
the runner shows what it returns. Take as many moves as you need, and name the cause
when you are sure.

## Move 1

Expect: one line if everybody uses the same Money; two lines with different versions if not
Check: d

## Move 2

Expect:
Check:

## Move 3

Expect:
Check:

## Move 4

Expect:
Check:

## Move 5

Expect:
Check:

## Cause

Cause: 4

## Next time

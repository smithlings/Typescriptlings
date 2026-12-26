# Predict before you run

Read order.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

Three people in the shop have three ideas for `addToOrder(lines, sku, quantity)`:

1. `quantity` stays a `number`. `addToOrder` looks at it and throws.
2. `quantity` gets a type of its own. `toQuantity(n)` checks a number and returns that
   type, and nothing else makes one.
3. `quantity` is one of `1 | 2 | 3 | ...` up to 500, and a type writes out the list.

## A colleague writes `addToOrder(lines, "FERN-1", 20)`. What does each idea do with it?

The first and the third accept it, and it works. The second refuses it: 20 is a number like
any other, and nobody has checked it. The colleague has to write `toQuantity(20)`,
although everybody can see that 20 is fine.

## A caller has a variable `n` of type `number`. What does each idea do with `addToOrder(lines, "FERN-1", n)`?

The first accepts it, and the check answers when the program runs. The second does not
compile until somebody calls `toQuantity(n)`. The third does not compile either, and
there `if (n >= 1 && n <= 500)` does not help: to the compiler `n` is still any number. It takes
a function such as `isQuantity(n): n is Quantity` to get `n` in, so the third idea needs a
second function as well.

## And what happens with NaN, 1.5 and "20", first when somebody writes them in the code, and then when they come from the page?

In the code: "20" never compiles. NaN and 1.5 compile only with the first idea, and its
check has to catch them. From the page: no type sees them, in none of the three. So each idea
needs a check that runs. And `n < 1 || n > 500` is not enough for it, because NaN, 1.5
and "20" all get past those two questions.

## Which idea would you take for the two callers in order.ts, and why?

We would take the first. There is one place where the number is used, so one check there
covers every caller, also the third one next month. The colleague can go on writing 20.
The others are not wrong. They refuse more before the program runs, and every caller
pays for it. The runner shows you such a design at the end.

## Ready? Write yes below once your answers are final.

yes

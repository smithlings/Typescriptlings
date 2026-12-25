Hints for this exercise, from far to near. Take one at a time.

## Two ways to a theme

One theme is written in the code, and one comes from a file. Ask for each of them who can
see the value, and when. You need something for both.

## A pattern in the type

The header shows a pattern with one form. A size has two, and "one of these" is a union.

## How much does `${number}` take?

Write `const size: Size = "12 px"` and look for a red line. The type takes nearly every text that
JavaScript can turn into a number. The file has a stricter rule, so it needs a check of its own. A
regular expression with `^` and `$` can say it: `[0-9]+` is one digit or more, `\.` a point,
`(...)?` a part that may be missing, and `(a|b)` one of two texts.

## From unknown to a size

02_type_predicates shows a function whose result the compiler believes. It is the bridge between
the check and the type here, and then no `as` is needed.

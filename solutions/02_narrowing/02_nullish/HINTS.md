Hints for this exercise, from far to near. Take one at a time.

## Which values count as missing?

The defaults are filled in with ||. Write down every value that makes the
left side of || be skipped.

## 0 and "" are falsy

|| falls back on anything falsy, so a deliberate 0 or "" is thrown away.
You want a fallback only for undefined and null.

## A nullish operator

There is an operator like || that falls back only on undefined and null.
Swap it in for both options.

Hints for this exercise, from far to near. Take one at a time.

## Search, then doubt the search

Searching for "formatMoney" finds some call sites and one false one. Then
search for every way money.ts is imported, and follow each import.

## Other names

A re-export can rename the function, a namespace import reaches it as a
property, and a dynamic import does the same at run time. A file with its
own function of the same name is not affected.

## Passed, not called

A function passed to map is called with more arguments than you see. With
a second parameter added, what would map pass as the currency?

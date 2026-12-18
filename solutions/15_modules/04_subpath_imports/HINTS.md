Hints for this exercise, from far to near. Take one at a time.

## Who reads "@/"?

The import uses an alias. Ask which file defines it, and whether Node
reads that file.

## The alias Node knows

Open the package.json next to checkout.ts. Its "imports" field defines an
alias that Node and the compiler both understand.

## Use that alias

Rewrite the import so it starts with the key from "imports", followed by
the rest of the path to money.ts.

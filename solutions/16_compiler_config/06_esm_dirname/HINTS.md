Hints for this exercise, from far to near. Take one at a time.

## Three paths

pages.ts builds three paths: the layout's, the template's and the output
file's. For each one, say in which folder the search starts, and who chose
the name.

## One error hides another

The first run stops at __dirname, which ES modules do not have. The layout
is found only because the tests happen to start in this folder; the child
process starts somewhere else.

## Two of them belong to the module

Start the layout's and the template's path at the folder pages.ts is in.
import.meta has a third field, next to the two in the header, that holds it:
`import.meta.dirname`.
The name the user typed is already treated the way they expect.

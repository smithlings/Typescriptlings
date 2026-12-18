Hints for this exercise, from far to near. Take one at a time.

## What does the test import?

The test asks prices.ts for a name. Read the export in prices.ts and ask
which name it offers.

## A default export has no name

export default gives the module one unnamed value. An import in braces
looks for an export with exactly that name and finds nothing.

## Give the function its name

Export the function under the name the test imports, as a named export,
and drop the default.

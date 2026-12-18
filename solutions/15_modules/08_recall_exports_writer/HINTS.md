Hints for this exercise, from far to near. Take one at a time.

## Read the package.json that was written

The failing test prints it. Look for "./internal/*" in it.

## Where did the private entry go?

The code does set a value for every private pattern. Ask what
JSON.stringify does with that value.

## Write the value JSON keeps

JSON has no undefined; a key holding undefined is left out of the text.
Node reads an "exports" target of null as refused, and JSON can carry
null. Store that, and widen the record's type to allow it.

Hints for this exercise, from far to near. Take one at a time.

## What does JSON.parse return?

Its type is any, so data.id and data.amountCents are any too, and the
returned object compiles as an Event whatever the body held.

## Make the compiler ask

Store the parsed value as unknown. Every use then needs a check first,
and the compiler tells you what is still unchecked.

## Check each part

Check it is a non-null object, that id is in it (`"id" in data`) and is a string,
and that amountCents is in it and a whole number (`Number.isInteger`). Return
undefined otherwise. If the compiler still calls amountCents unknown after that,
`as number` is right: you have just checked it.

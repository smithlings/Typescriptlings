Hints for this exercise, from far to near. Take one at a time.

## Two problems, one after the other

Node and the compiler refuse both imports for the same reason; the message
says what they are missing. Once that is fixed, the tests replace build.json.

## Where does the type come from?

The compiler read the sample build.json and wrote a type from it. On the
server another file is loaded under that type, and nobody looks. To the
running program the imported value is as unknown as a parsed request body.

## Check it like any outside data

Hand the imported value to a function that takes unknown, checks each field
with typeof (and Number.isInteger for the number), and throws an error with
the file and field in it. Use only what that function returns.

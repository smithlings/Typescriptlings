Hints for this exercise, from far to near. Take one at a time.

## What was sent

Compare the expected '{"nickname":null}' with what came out. Which value
did the clear branch store?

## JSON has no undefined

JSON.stringify leaves out fields whose value is undefined. null is a JSON
value and is written.

## Mean clear on the wire

Store null in the clear branch, and widen the body's type to allow it.

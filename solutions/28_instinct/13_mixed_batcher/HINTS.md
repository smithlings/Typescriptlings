Hints for this exercise, from far to near. Take one at a time.

## Two separate bugs

One test is about when the flush runs, the other about what happens when
the write fails. Take them one at a time; chapter exercises 01 and 02 are
the same ideas in smaller code.

## When the flush runs

A flush queued as a microtask runs before the handler resumes after its
await. Something that runs only after all microtasks would wait for it.

## Both outcomes

The promise from the write is handled only for success. Give it a handler
for failure too, and pass the error on to every waiting caller.

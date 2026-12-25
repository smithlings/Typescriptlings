Hints for this exercise, from far to near. Take one at a time.

## Watch one number

Compare how many readings were taken out of the database with how many the
client has. In the shipped code nothing connects the two. Which line could
notice that the client is behind?

## The loop has to wait

`write` returns false when the buffer is full, and "drain" says that there is
room again. If the loop waits for it, the database cursor waits too, because
`for await` asks for the next reading only when the body is done.

## Three ways to end

Waiting for "drain" is right while everything goes well. Go through the
others: a client that leaves while you wait, a cursor that throws, and the
time between the last `write` and the moment the client has it. By hand, each
needs its own code.

## The helper that knows all of them

`pipeline` connects a source to a stream. It waits when the stream is full,
and when one side stops it closes the other. The source may be an async
generator, which is a good place to turn a reading into a line.

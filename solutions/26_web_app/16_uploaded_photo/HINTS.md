Hints for this exercise, from far to near. Take one at a time.

## Where the memory goes

`arrayBuffer()` gives its answer when the last byte is there. Everything that you check after that
line comes too late. Which of the checks need the whole file, and which only the bytes so far?

## Look at each piece as it comes

An async generator (13_async_control/04) can stand between the body and the file: it takes a piece,
counts, and passes it on, or throws. `writeFile` accepts such a generator, as in 20_stdlib_modern/02.
Keep the first 8 bytes for later. They may come in 8 pieces, so do not look at the first piece alone.
A request without a body has `null` there, and that is an empty file.

## Everything that can end early

Count the ways out: too large, not a photo, the sender has left, the disk is full. In each of them a file
has been begun. In 20_stdlib_modern/02 the file had another name until it was complete, and one place removed it,
whatever the error was.

## The parts

`writeFile(partial, checked())`, where `checked` goes through the body with `for await` and throws an
error with the status 413 when there are too many bytes. After that, compare the first bytes with the two lists and
throw one with the status 415 if neither fits. Then `rename`. All of it is in one `try`, and its `catch` removes the
partial file and throws the error again. For such an error Hono has the class `HTTPException` in "hono/http-exception":
`new HTTPException(413, { message: "..." })` becomes the answer by itself. A class of your own does as well (10_errors/03),
if the handler catches it.

Hints for this exercise, from far to near. Take one at a time.

## Two questions, not one

What do the bytes say, and what do the characters mean? Solve the second with a whole file first:
the first four tests need nothing else. Cutting at `\n` and `,` will not do, because
whether these characters mean anything depends on what came before them.

## Where am I?

Go through a line with your finger, one character at a time. What do you need to know to decide
about the next character? If you can say that in a few words, those are your variables. The
moment after a quote inside quotes needs a word of its own, since only the next
character tells what it was.

## Between two pieces

What you remember must outlive the piece, so it cannot begin afresh inside the loop. That is
also true for the decoder: `decode(piece, { stream: true })` keeps the first half of a
letter for the next call. When the pieces are over, one more look is needed: is there a line that
nobody has given out, and are you still inside quotes?

Hints for this exercise, from far to near. Take one at a time.

## Count what was read

The failing test asks for one chunk of 10 from a source of 100,000 lines,
and the message says how many lines were read. Find the line in chunks
that reads them all.

## The loop finishes before anyone asks

chunks collects every chunk into an array and only then hands it out.
The caller stopping after the first chunk changes nothing, because the
reading is already done.

## Hand out each chunk when it fills

Turn chunks into a generator function and hand out each chunk at the
point where the code now pushes it onto the array, then the short last
one. The return type becomes a Generator of chunks.

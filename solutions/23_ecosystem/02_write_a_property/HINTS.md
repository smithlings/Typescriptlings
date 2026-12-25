Hints for this exercise, from far to near. Take one at a time.

## Read each mutant's first line

Each file in mutants/ starts with a comment naming its bug: a dropped short
chunk, an empty chunk, a chunk that is too long. The last one behaves for
any example and misbehaves inside a property, so only the assertions in your
property can catch it.

## Three facts about any result

Put back together, the chunks are the input. No chunk is empty. No chunk
is longer than size. Each mutant breaks one of them.

## One property, three assertions

Generate any array of integers and any size from 1 to 10. Assert that the
chunks put back together with `.flat()` deep-equal the input, and that
every chunk's length is from 1 to size.

Hints for this exercise, from far to near. Take one at a time.

## Units or prices

Compare the failing statement with the expected one. Are the unit counts
wrong, or only the cents? That tells you which half of the pipeline to read.

## Count the events at each step

buildStatements is a chain of steps. Log how many events leave each one
and compare with the feed by hand: twelve lines, one comment, one
November event, one redelivered copy.

## What counts as the same event

The feed says a retry repeats a line with the same event id. Look at what
the step that drops retries actually compares.

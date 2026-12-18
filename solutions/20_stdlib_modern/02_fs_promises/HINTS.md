Hints for this exercise, from far to near. Take one at a time.

## Which call fails, and when?

The first report fails because the year folder does not exist; the second
report in a month fails because the month folder does.

## mkdir has an option for both cases

One option of mkdir creates any missing parents and treats an existing
folder as success. Look it up in the node:fs documentation.

## One option, no checks

Pass that option to the mkdir call. Do not add an existence check before
it; the option already covers that case without a race.

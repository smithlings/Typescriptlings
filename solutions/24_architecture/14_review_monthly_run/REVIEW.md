# Review: the monthly run

A colleague at the software company of a nursery asks for your review. The tests are green. The whole
change is in `change.diff`, with the line numbers of the new files.

> **Small children, numbers, and a run that starts again**
>
> - From May on, a day costs 56.00 for a child who is not three yet on the first day of the month.
>   For all others it stays at 42.00.
> - The tax office wants a number on each invoice, one after the other and without a gap.
> - In April the mail server went away in the middle of the run, and the office wrote the other
>   invoices by hand. Now the run starts again after a minute, and gives up when the third
>   attempt fails.
> - The log says how much money to expect.

On the last day of each month the office looks at a preview of the coming invoices. That program
is not part of the change. It calls `monthlyRun` with a `store` that saves nothing and a `send` that
prints the invoice on the screen.

Two forms of SQL in `db.ts`: `INSERT ... SELECT 0 WHERE NOT EXISTS (...)` adds the row only if the table
is empty, and `RETURNING last` gives back the new value of the row that was updated.

Comment on what you would want changed before this is merged. A good review finds the
problems and leaves the rest alone: some lines look odd and are fine, and some could be
nicer but are not worth your colleague's time. The runner counts what you find and also
your false alarms.

Write one comment per line, as `file:line` and a sentence that says what goes wrong for
whom, for example `tickets.ts:12 two buyers can get the last seat`. Then write yes under
the last heading.

## Your comments

run.ts:27 a retry starts with the first child again, so everyone whose mail went out before the failure gets a second invoice
invoices.ts:27 the age is taken today and not on the first of the month, so a child who turns three in May pays too little for May
run.ts:13 the number comes from the real database and not from the store, so every preview uses up numbers and leaves a gap

## Next time

## Ready? Write yes below once your answers are final.

yes

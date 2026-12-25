Hints for this exercise, from far to near. Take one at a time.

## What can go wrong besides the return value?

remindOverdue returns ids, but its real job is the emails. A bug can send
the right ids and the wrong mail, or no mail at all.

## Four invoices, one call

Build one list with a paid invoice, one due later, one due exactly now and
one overdue. Assert the ids returned and the arguments of every call the
fake recorded, address first, subject second.

## Make the fake fail

Give remindOverdue a mailer whose send rejects, and check with an awaited
assert.rejects that the whole call rejects: `await assert.rejects(remindOverdue(...))`. A version that forgets to wait
for the mailer resolves instead.

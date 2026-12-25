Hints for this exercise, from far to near. Take one at a time.

## Write down who holds what

ALTER TABLE wants the table for itself, and here it reads all rows while it has it. Look at the table in the README, in
"Changing a busy table": one form of it adds a constraint without reading a row, and another one reads the rows and
lets others work. How long does the first one hold its lock: until the statement ends, or until the transaction ends?

## The queue

The report disturbs nobody, and ALTER TABLE only waits for it. But everybody who comes later stands behind the
ALTER TABLE. It has to leave the queue after a while, let the others through and come back. There is a setting for
the first part, with the code 55P03, and the second part is a loop. A setting stays on its connection, and
the pool lends that one out again. `SET LOCAL` ends with the transaction.

## Run it again

A stopped run may have added the constraint and not checked the rows. ADD CONSTRAINT has no IF NOT EXISTS. It
fails with 42710 when the name is there already, and pg_constraint lists what there is. VALIDATE on a constraint that
is valid already does nothing.

## Stop it

An aborted signal means nothing to pg: the statement goes on in the server, also when nobody waits for its answer.
"Stopping a statement" in the README shows how a second connection ends it. For that you need the number of the first
one before the long statement begins. Which error do you get then, and which one does the caller want?

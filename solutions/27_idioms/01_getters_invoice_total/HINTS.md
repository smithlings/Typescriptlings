Hints for this exercise, from far to near. Take one at a time.

## Run it twice

The first invoice is right. Call invoiceTotal twice with the same lines and
compare. Where does the second call find the first call's lines?

## Who owns the state

The calculator is created once, when the module loads, and every call feeds
it more lines. Nothing in the job needs to survive between calls.

## Without the object

Totalling a list of lines needs only the list. The class, its accessors and
the shared instance can all go; the loop inside getTotal is the part to keep.

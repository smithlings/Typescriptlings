Hints for this exercise, from far to near. Take one at a time.

## Receipts land in the shop's inbox

Pass { data: { order: { id: "ord_3", total_cents: 1500 } } } to parseOrderPaid
and print the event. Nothing fails, and it has an email. Where does it come
from?

## The schema is not the problem

receipts.ts requires an email and gets one. Look at what happens to the body
before the schema sees it.

## Which fields can be missing?

unpack gives two fields a fallback. For one, the header says what to do when
the provider leaves it out. The other is something a receipt cannot be sent
without.

## Let the check see the gap

Pass on what the provider sent, also when that is nothing. The schema then
refuses the event and says which field is missing.

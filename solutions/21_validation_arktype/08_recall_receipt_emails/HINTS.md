Hints for this exercise, from far to near. Take one at a time.

## Receipts land in the shop's inbox

Parse { orderId: "ord_3", totalCents: 1500 } and pass the result to
receiptRecipient. Nothing fails, and an address comes back anyway.

## Which fields can be missing?

A receipt cannot be sent without a customer email, yet both the schema and
the code that reads it treat the customer as something an event may lack.
The name really is optional; the customer is not.

## Let the schema say what must be there

Make the customer required, so a body without one comes back as errors.
Then the readers no longer need to guard it or invent an address.

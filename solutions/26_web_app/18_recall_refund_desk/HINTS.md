Hints for this exercise, from far to near. Take one at a time.

## The symptom

Every refund answers 404, even for an order that exists and belongs to
the customer on the page. Log what book.refund receives in each parameter.

## Why the compiler let it through

CustomerId and OrderId are both just string. To TypeScript they are the
same type, so passing one where the other belongs type-checks.

## Make the mix-up a type error

Chapter 09 had a way to make two string types incompatible. Use it on
both ids, then let the compiler show you the call that is wrong.

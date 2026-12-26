Hints for this exercise, from far to near. Take one at a time.

## Look at what arrived

The first test prints the request that reached the new address. Compare it with
the one in `placeOrder`, field by field.

## Before or after

A check of the answer comes after the request was sent on. Is that early enough
for the key?

## The option

`redirect` has two other values than "follow". With "error", fetch rejects when it
meets a redirect. With "manual", you get the 301 itself, and `res.ok` is false for
it. Which of the two functions needs one?

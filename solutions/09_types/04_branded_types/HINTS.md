Hints for this exercise, from far to near. Take one at a time.

## Why both are accepted

OrderId is plain string, and a UserId is a string too, so it fits. UserId
already carries a brand field that exists only in the type.

## Follow the errors

Once OrderId has a brand of its own, the compiler points at every place that
passed off a string as an order id. There are two, and they deserve
different answers.

## Who may cast?

orderId has just checked the text, so it may say what the text now is.
orderIdsIn has checked nothing. A cast there silences the compiler and lets
a user id through.

## Reuse the check

Send every piece of the list through the function that checks one, without
the spaces around it.

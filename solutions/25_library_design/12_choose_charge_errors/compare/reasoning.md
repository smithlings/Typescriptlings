{b} copes better here. It already turns the gateway's codes into this
library's own `failure` field on its own error class, so `isRetryable` is
one line, and the invoice id is already a field. {a} has only a message and
a cause: to answer the question without the caller reaching into the
gateway's error, it has to grow an error class, a field, and the code
mapping, which is most of {b}, written under pressure.

{a} would win if the only consumers were logs and a 500 page: nobody
branches on the failure, the message and cause tell the on-call engineer
everything, and {b}'s mapping table is one more thing to keep in step with
the gateway's codes. Structure an error when a caller will branch on it,
not before.

Next quarter the billing team moves to a second card gateway, with its own
error class and its own codes. Callers must not depend on either gateway's
errors, yet the nightly job has to decide whether to retry:

- export `isRetryable(err: unknown): boolean`, true when the gateway was
  unavailable or timed out, false for declined cards and for errors that
  did not come from `chargeInvoice`;
- the error carries the invoice id as a field, `invoiceId`, for the support
  dashboard, so nobody parses it out of the message.

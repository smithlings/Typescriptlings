10_errors/02_cause

loadOrder wrapped the store's failure in a new Error that named the
order but dropped the error it caught. onError decided the status on
err.cause, so a NotFoundError behind the failure was invisible: missing
orders became 500s, and the outage log had no reason in it. Passing
{ cause: err } keeps both.

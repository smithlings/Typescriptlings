04_functions/04_this_binding

sendAll passed mailer.send to map as a bare function, so each call ran
with this undefined, and reading this.#transport threw a TypeError.
allSettled did its job and turned all of them into failures, so the bug
looked like every address being bad. Calling send on the mailer, or
making send an arrow-function field, keeps this bound.

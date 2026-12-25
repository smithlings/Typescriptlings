13_async_control/09_listener_leak

A signal keeps every function that listens to it, and with it everything the function uses. Here that is
the controller of each call. A library does not know how long the signal of its caller lives, so it has to
take off what it put on, as soon as the call is over. `AbortSignal.any([signal, call.signal])` does the same
without a listener of your own.

It was hard to see because the code looks tidy: there is a `finally`, and there is `once`.
But `once` only tidies up after an abort, and a normal day has none.

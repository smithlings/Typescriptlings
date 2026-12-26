12_promises/02_promise_all

In chapter 12 there were three calls, one below the other. In a loop there
is only one await, so it is easier to miss that it runs 60 times.
Promise.all sends the requests together and keeps the results in the order
of the list. If the service has a limit, cap how many are open at once.

12_promises/02_promise_all

The loop awaited each person's hours before sending the next request, so
the summary took the sum of all the waits: 60 people, 60 seconds. Unlike
the dashboard's three fixed calls, the work here was a list of any length
inside a tidy-looking for...of, which hides the waiting. Mapping the list
to promises and awaiting Promise.all sends them all at once and still
keeps the staff-list order.

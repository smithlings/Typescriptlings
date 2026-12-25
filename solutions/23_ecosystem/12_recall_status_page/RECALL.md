12_promises/03_all_settled

Promise.all is right when you need all the results or none. It gives you the
first error and throws the other results away. A status page is made for the
moment when something is down, so it needs each result by itself, and
Promise.allSettled gives that.

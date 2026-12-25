13_async_control/03_bounded_concurrency

map with an async function starts the work for every item at once, and
Promise.all only waits for it. With a short list that is what you want, so
the handful of documents worked. Here the limit belongs to somebody else,
and only a longer list reaches it.

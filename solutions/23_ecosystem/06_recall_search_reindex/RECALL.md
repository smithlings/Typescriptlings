13_async_control/03_bounded_concurrency

There every item started at once and the test counted the peak. Here the
same Promise.all over the whole list met a service with a limit of its
own: it answered 429 to every push past the fourth, so the route turned a
working reindex into a 502. Capping open pushes at MAX_OPEN fixes it.

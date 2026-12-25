13_async_control/05_timeouts

Promise.race only decides whose result you get. It does not stop the others.
A timer that is left over often does no more than keep the process alive for
a while, but this one had a warning in its callback, so it filled the logs.
Clear it in a finally.

Hints for this exercise, from far to near. Take one at a time.

## Three tests, three ideas

One test wants a failed job recorded, one wants at most `workers` jobs at
a time, and one wants an abort to stop new jobs. The shipped code ignores
workers and signal entirely.

## Start from the worker loop

Build the same worker loop as 03_bounded_concurrency: a fixed number of
workers, each taking the next job until none are left.

## Inside the loop

Before taking a job, check the signal as in 01_abort_signal, so an abort
rejects the run. Around each send, catch the failure and record it as an
outcome with the error's message, the way 10_errors returns expected
failures as values.

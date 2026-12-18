13_async_control/01_abort_signal

The signal was checked once, before any work, and never passed on. Here
the work is a child process: unless execFile gets the signal it keeps
running after the abort, and without a check between checks the next one
starts anyway. A pre-push hook that ignores Ctrl+C is the visible result.

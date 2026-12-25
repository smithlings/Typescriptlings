13_async_control/01_abort_signal

An abort does nothing by itself. Each step has to look at the signal or pass
it to something that does. Here the work is another process: execFile ends
it on an abort, but only when it has the signal in its options.

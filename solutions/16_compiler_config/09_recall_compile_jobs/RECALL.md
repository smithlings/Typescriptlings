04_functions/02_options_object

tscArgs took three positional booleans, and releaseJob passed true in
the second slot meaning incremental. That slot was watch, so the release
job started tsc in watch mode and never exited. An options object names
each flag at the call site, so { incremental: true } cannot land on the
wrong one.

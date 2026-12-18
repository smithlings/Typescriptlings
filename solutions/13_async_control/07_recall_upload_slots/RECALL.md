10_errors/06_finally

withSlot gave the slot back on the line after the work, so a rejected
upload skipped it. Each failure kept one slot for good, and with two slots
two failures were enough for every later upload to wait forever. In async
code the throw comes from the await, but the fix is the same: put the
release in a finally around the awaited work.

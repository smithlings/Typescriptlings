Hints for this exercise, from far to near. Take one at a time.

## Sample, do not guess

A sampling profiler stops the program a thousand times a second and notes
which function is running. Functions that show up in many samples are where
the time goes. Node has one built in; look for a flag on `node` itself that
writes a CPU profile.

## Reading the profile

The flag writes a `.cpuprofile` file. Chrome DevTools (Performance tab, load
profile) and VS Code both open it. Sort by self time: total time includes
the functions a function calls, so `exportCsv` is high there and tells you
little.

## Count the work, not the syntax

A regex or a date formatter looks heavy, but each runs once per field. Look
for a function whose work grows with two inputs at once.

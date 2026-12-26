10_errors/06_finally

What you take, you must give back on every way out, and finally is the place
for that. In async code the error comes out of the `await`, but the rule is
the same. The failed upload itself was reported correctly, so the slot was
the only thing missing, and nobody saw it until all were gone.

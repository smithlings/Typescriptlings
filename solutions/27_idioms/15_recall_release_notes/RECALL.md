03_loops/01_for_of

for...in walks the keys of an array, and the keys are strings. The loop
still visited every note in order, so it looked right; only the numbering
broke, because "0" + 1 is "01". Here the index was wanted as well as the
value, which is the case entries() covers.

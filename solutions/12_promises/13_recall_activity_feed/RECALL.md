05_arrays/03_to_sorted

reverse and sort change the array and return the same one, and toReversed
and toSorted return a copy. The promise made this harder to see. Keeping a
promise saves the second request, but everybody who awaits it gets the same
array, and not one of their own.

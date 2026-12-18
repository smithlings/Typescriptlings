05_arrays/02_sort_numbers

The durations were sorted with toSorted() and no comparator, which compares
them as strings, so 9 ms ranked above 100 ms and the cutoff for "n slowest"
landed on the wrong test. The second sort had a comparator and was right,
which made the first easy to read past.

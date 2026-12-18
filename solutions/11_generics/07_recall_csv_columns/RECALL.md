03_loops/04_loop_closures

columns() declared its loop counter with var, so all the cell functions
closed over one shared i. The headers were read during the loop and came
out right; the cells were read later, by toCsv, when i had reached
fields.length, so fields[i] was undefined and every cell was "undefined".
The generic types were all correct and could not catch it.

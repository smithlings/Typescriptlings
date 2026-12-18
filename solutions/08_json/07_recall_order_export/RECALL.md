05_arrays/05_reduce_empty

The JSON checks were right: "lines": [] is a valid array of valid lines.
But the total was a reduce without a start value, which throws on an empty
array, so an order with no lines crashed the finance report. Giving reduce
0 to start from makes the empty order total 0, and fixes the result's type.

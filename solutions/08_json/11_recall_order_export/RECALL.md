05_arrays/05_reduce_empty

Without a start value, reduce takes the first element as the start, and an
empty array has none. The checks made this hard to see: they are right, and
they still let through a value that the next line cannot handle. With 0 as
the start, an order without lines costs 0.

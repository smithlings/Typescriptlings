05_arrays/01_references

An assignment does not copy an array, it gives it a second name. After the
first save the rows in the database were right, so a test that looks only at
them finds nothing. The mistake was in the order that the caller still had,
and it came out when that order was used again.

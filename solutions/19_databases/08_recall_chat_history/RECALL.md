08_json/04_bigint

There a bigint broke on the way out to JSON. Here the 64-bit id broke on
the way in from SQLite: an INTEGER column is read as a JavaScript number
by default, and node:sqlite throws on values past 2^53 instead of rounding
them. Reading the column as bigint keeps the id exact.

Hints for this exercise, from far to near. Take one at a time.

## Read the error, then the return type

The error is on the test's `const totals: number[]` line. Hover over the
call, or read the return type of pluck, and work out what it becomes for
the invoices.

## keyof T is every key at once

key is typed keyof T, so inside the signature it stands for any of the
keys, and T[keyof T] is the type of any field: string | number here. The
signature forgets which key the caller actually passed.

## Let the key have its own type parameter

Give the key a second type parameter limited to T's keys, and use that
parameter to look up the result type. Then the compiler keeps the literal
"totalCents" that the caller passed.

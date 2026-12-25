01_basics/04_money_cents

Most decimal fractions have no exact value in a JavaScript number, so a sum
of them can be wrong by a tiny amount. The balance hid it, because
toFixed(2) rounds, and the page showed $0.00 for an account that could not
be closed. Whole cents are exact.

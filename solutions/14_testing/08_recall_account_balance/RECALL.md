01_basics/05_money_cents

The ledger amounts were parsed as dollars and added as floats, so a
ledger that cancelled out summed to a few billionths instead of 0. The
balance hid it, because toFixed(2) rounds, but settled compared with ===
and failed. Converting each amount to whole cents before adding makes
the sum exact.

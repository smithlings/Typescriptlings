02_narrowing/03_optional_chaining

There ?. was the guard for an avatar a user may not have. Here it was put
on the customer, which every paid order must have. Together with an
optional key in the schema and a fallback address, a broken event did not
crash or get refused: it quietly mailed the receipt to the shop itself.

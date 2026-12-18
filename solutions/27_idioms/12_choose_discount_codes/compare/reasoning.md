The plain switch wins this time.

In {a}, SPRING is one new case with its own line of arithmetic. Nothing else
in the file moves, and no other code can be affected by it.

{b} describes codes as data, and its data only knows two shapes: a percent
and a flat amount. SPRING is a third shape, a capped percent, so the change
goes into the type, the table and the interpreter at once. The extra field
is optional, so every percent rule now carries a question the other rules
never ask. A few more codes like this and the rule type becomes a small
language that has to be learned before anyone can add a code.

{b} wins when the codes stop living in the source: if marketing wants to add
and remove codes from a JSON file or an admin page without a deploy, a table
of plain data is what you load, and {a} would have to be rewritten into it.
It also wins when there are dozens of codes of the same few shapes.

Ask whether the next codes are new numbers or new rules. Data handles new
numbers; code handles new rules.

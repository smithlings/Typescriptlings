The table wins this time.

In {b}, everything the page knows about a status is one row. A new status is
one new row, and a new fact about statuses is one new column: the
`satisfies Record<OrderStatus, ...>` check refuses to compile until every
row has it. Reading the table answers "what does a refunded order look
like?" in one place.

{a} keeps one switch per fact. The new status is an edit in two switches,
and the new fact is a third switch that lists all six statuses again. The
compiler still catches a missing case, but the facts about one status are
now spread over three functions, and the next fact adds a fourth.

{a} is the better start when the facts are not lookups. If the colour of a
shipped order depended on how late it was, or the label needed the order's
date, each function would need real code, and a table of constants would
turn into a table of functions that is harder to read than a switch.

Ask whether each new requirement is a value per status or a rule per
status. Values belong in a table; rules belong in code.

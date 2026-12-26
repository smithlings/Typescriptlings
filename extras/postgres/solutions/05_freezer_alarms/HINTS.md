Hints for this exercise, from far to near. The first is for both pages, the second for the page of a freezer, and the others for the open alarms. Take one at a time.

## Look for the rows that nobody wanted

In each plan, compare "rows" with "Rows Removed by Filter". A condition under Filter is checked on rows that have been
read already. A condition under Index Cond decides which rows are read at all.

## The page of a freezer

The index knows freezers as numbers, and the query asks for a text that is made from the number. What
happens if you leave the column as it is? pg sends every value as text anyway, and Postgres turns it into the
type of the column. A `Number` in between would lose digits of a very large id.

## The page of open alarms

Postgres walks through the index from the oldest alarm on and looks at each one: is it open? No other way of
writing the query helps, because no index knows which alarms are open. With handled as the first column of an index,
the open ones lie together, and Postgres still does not see that they are in the order of the page.

## An index with a WHERE

CREATE INDEX can end with a WHERE, like a query. Then only the rows that meet the condition are in it, and it can be
used by a query with the same condition. The README has an example. Which rows do you want in it, and which
columns put them into the order of the page?

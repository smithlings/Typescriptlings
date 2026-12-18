Hints for this exercise, from far to near. Take one at a time.

## Read the SQL the function builds

Print the query string for the name ' OR '1'='1 and read it as the
database would. The name is no longer a value; it is part of the condition.

## The SQL text and the values must travel apart

Anything spliced into the SQL string is parsed as SQL. A value handed to
the statement when it runs is never parsed, whatever quotes it contains.

## One placeholder, one argument

Write the condition with a ? where the name goes, without quotes around it,
and pass the name to all().

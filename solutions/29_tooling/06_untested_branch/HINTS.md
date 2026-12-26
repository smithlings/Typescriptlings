Hints for this exercise, from far to near. Take one at a time.

## Let the runner count

The test runner can record which lines and branches ran while the tests
ran. Look through `node --help` for a test coverage flag.

## Reading the report

The report lists, per file, the percentage of lines and branches covered
and the numbers of the lines that never ran. Open vat.ts at those lines.

## A country in the table is not a tested country

Several rows use the country you are looking for. Check which conditions
those rows meet, and which combination none of them does.

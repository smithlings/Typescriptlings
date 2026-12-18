Hints for this exercise, from far to near. Take one at a time.

## Which variables are not checked?

LOG_LEVEL is already checked. Try PORT=eighty and a missing DATABASE_URL
and see what loadEnv does with them.

## PORT

Number("") is 0 and Number("eighty") is NaN. Check for a whole number in
range after converting, and treat a missing PORT as 3000 before you do.

## DATABASE_URL

A missing value and a value that is not a URL both need an error that
names DATABASE_URL. URL.canParse tells you which strings new URL accepts.

Hints for this exercise, from far to near. Take one at a time.

## Look at what Grace's phone becomes

Grace has no phone, so the column is NULL. Run the test and read what the
returned phone is.

## String() turns everything into a string

String(null) is the four-letter string "null". A null value has to be
recognised before anything converts it.

## Decide NULL in the mapping

Check the phone column for null where the object is built, and use
undefined in that case. Only the other case needs String().

## The rows that are missing

Run `SELECT NULL = NULL, NULL <> 'no calls'` in your head, or in a small script. Neither
answer is 1, so WHERE keeps none of these rows. Which people in the test have a NULL in the
column that you compare?

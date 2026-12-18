Hints for this exercise, from far to near. Take one at a time.

## An old row is missing two keys

readPreferences({}) throws because timezone and digest are required, and a
row from before they existed has neither.

## Optional is the wrong answer

Making them optional would load the row, but every caller would then have
to handle a missing timezone. The header shows a form that fills the gap
as the row is read.

## A default goes after the type

In each definition string, write the default after the type, the way the
header's uploadMb does: UTC for the timezone, weekly for the digest union.
A string default is quoted inside the definition string.

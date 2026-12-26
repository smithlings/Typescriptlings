Hints for this exercise, from far to near. Take one at a time.

## Stage 1: the width comes first

You can only fill up a text when you know the longest one in its column. So make all texts of the table before you build a line. `padEnd` fills up a text with spaces, and `trimEnd` takes the spaces off its end.

## Stage 2: what is a column?

In stage 2 two options say something about the same column. Look for the places in your code that ask for each of them. `padStart` puts the spaces in front of a text. `Object.hasOwn(object, name)` is true only for a field that the object has itself, and not for one that it inherits.

## Stage 3: a field is a special case

In stage 3 a column can be computed. A field can be described in the same way: its heading is the one in `headings` or else its name, its value is `row[field]`, and it is at the right edge if `right` has it. If you turn every entry into this form at the start, the rest need not know what it was.

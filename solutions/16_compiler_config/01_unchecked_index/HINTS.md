Hints for this exercise, from far to near. Take one at a time.

## Read the compiler's error

It points at parts[0] and parts[1]: each might be undefined. The tests
show which lines should come back as undefined.

## Check the elements, not the length

A check on parts.length does not change the type of parts[1]. A check of
the value itself does, and destructuring gives each part a name to check.

## Name every way a line is wrong

Return undefined when the method or the path is missing, when there is a
third part, or when the path does not start with "/" (`path.startsWith("/")`). After those checks
both names are plain strings.

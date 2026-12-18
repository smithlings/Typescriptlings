01_basics/03_parse_numbers

The flag arrived as a string, like every command-line value, and parseInt
read "8x" as 8 and "2.5" as 2 without complaint. The NaN check only caught
text with no leading digit. Number with Number.isInteger refuses the whole
string unless all of it is a whole number, so the typo stops the build.

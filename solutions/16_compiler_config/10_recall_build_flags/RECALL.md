01_basics/03_parse_numbers

parseInt reads as far as it can and does not say that it stopped. A flag is
always text, and the NaN check after it looked careful, but it only catches
text that does not start with a number. Number reads the whole text or gives
NaN, and Number.isInteger refuses the fractions.

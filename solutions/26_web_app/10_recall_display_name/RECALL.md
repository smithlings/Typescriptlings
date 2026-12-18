01_basics/04_graphemes

The length limit counted `text.length`, which is UTF-16 code units. A flag
is 4 of them, a skin-toned or ZWJ emoji up to 11, and an accented e
typed as e plus a combining accent is 2. So names that fit the label's
promise were refused.
Web forms meet this all the time: limits shown to people should count
graphemes, while limits for storage count bytes, and those are a third
number.

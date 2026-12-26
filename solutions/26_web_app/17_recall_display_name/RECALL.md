01_basics/05_graphemes

`length` counts UTF-16 code units, and a person counts what they see. An é
can be 2 as well, when it was typed as an e and an accent. Intl.Segmenter
counts as a person does. A limit for storage is another matter: that one is
in bytes.

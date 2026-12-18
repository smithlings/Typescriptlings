11_generics/03_keyof

The column is chosen by name, as a string, so "durationMS" compiled and
read undefined from every row. Number(undefined) || 0 then made every row
equal, and the sort kept arrival order without a word. Typing the column
as a key of SlowQuery (here, only its numeric keys) turns the typo into a
compile error and removes the cast.

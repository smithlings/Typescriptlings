08_json/04_bigint

In chapter 08 a bigint made trouble on the way out, to JSON. Here a large id
makes trouble on the way in. An INTEGER in SQLite has 64 bits, so read such
a column as a bigint and pass it on as a string. node:sqlite is strict and
throws. Other drivers may round the id without a word.

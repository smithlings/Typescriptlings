08_json/05_undefined_vs_null

A key with undefined disappears on the way to JSON, and one with null stays.
For a package this is the difference between "nothing said about this
folder" and "refused": Node blocks a path only when its entry is null.

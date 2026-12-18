03_loops/03_labels

The scan meant "skip this file" on the generated marker, but a bare
continue only skipped that one line, and the inner loop went on listing
the file's console.log lines. In chapter 03 a bare break let the outer
loop overwrite a result; here a bare continue let a whole file through.
A label on the file loop (or the inner loop moved into a function that
returns early) says which loop is meant.

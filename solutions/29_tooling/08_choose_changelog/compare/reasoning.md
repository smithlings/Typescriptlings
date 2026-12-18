{a} copes better. It keeps the whole commit in hand while it builds each
line, so the hash is one edit on one line. {b} turns each subject into a
parsed record early and passes only that record on, so the hash has to be
added to the record type, to the parser's signature and to its call, and
then used in the renderer: four edits across three stages for a one-field
change. The stages in {b} pay for themselves when sections change often,
for example when teams can add their own sections (perf, docs, security)
or order them from config: that is one entry in its table, while {a} grows
another array, another branch and another `if` each time.

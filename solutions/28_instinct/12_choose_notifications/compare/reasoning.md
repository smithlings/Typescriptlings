# How each design coped

{b} keeps everything about one channel in one object. Adding push was one
new entry, and the compiler pointed at it: Record<Channel, ...> refused to
compile until push had a limit and a format. The ASCII rule became one
more field, so every channel had to answer the question, and a reader sees
all of push in a single line.

{a} spreads each channel over several switches, one per question (shape,
limit, and now ASCII). Push touched every switch, plus a new one. The
compiler caught the missing cases in the switches with a return type, but
the new asciiOnly switch has a default branch and would have let a fifth
channel through silently.

{a} would win if the next change were one question asked of every channel
at once, such as "every message gets an [URGENT] prefix when urgent": one
function, one edit. When channels come and go more often than questions
do, grouping by channel is cheaper.

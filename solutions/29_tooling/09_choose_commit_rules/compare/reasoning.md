{b} copes better. Its rules are already values with names, so switching
them off and prefixing their messages is one filter and one map in one
place, and a fifth rule gets both for free. In {a} every `if` has to learn
its own id twice, once for the switch and once for the message, and the
next rule someone adds can easily forget either. {a} would win if the
rules had to share work or order in ways a flat list hides, for example a
check that only makes sense once another has passed ("no blank line"
only when the subject is short), which is a plain nested `if` in {a} and
an awkward dependency between entries in {b}.

The change adds a second caller of the pricing rules, and {b} already has
them in a function that takes typed lines and knows nothing about HTTP.

{b} adds a three-line quoteTotal that calls quote. Nothing else moves,
and the job and the endpoint cannot drift apart, because there is only
one copy of the rules.

{a} had the rules inside the handler, woven into the loop that checks the
body. To give the job the same rules, the pricing has to be pulled out
into a function of its own, the loop split in two, and a Line type
introduced: the end state is {b} by another name, reached by editing the
riskiest code in the file. The tempting shortcut, copying the arithmetic
into quoteTotal, is how a quote and a re-price come to disagree after the
next discount change.

{a} is the better start while the endpoint is the only caller and the
next change is to the request itself, say an optional coupon code in the
body: one function changes, where {b} would touch the parser, the Line
type and quote.

Neither is wrong. Ask how many places need the rules: one caller makes a
separate core an extra hop, two make it the thing that keeps them equal.

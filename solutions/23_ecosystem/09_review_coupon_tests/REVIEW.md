# Review: the coupon tests

A colleague at a garden centre asks for your review. The tests are green. The whole change is in
`change.diff`, with the line numbers of the new files.

> **Property tests for the coupons**
>
> Our three example tests only knew the baskets that somebody had thought of. Now fast-check
> makes 100 new baskets and coupons for each rule, on every run, so this covers everything. The old
> examples are not needed any more and are gone. `total` and `discount` are exported now,
> because the tests use them. What a customer pays has not changed.
> The option `examples` gives fast-check cases that it has to try first, before its own.
> An "arbitrary" is its word for a thing that makes random values, such as `fc.integer()`.

Comment on what you would want changed before this is merged. A good review finds the
problems and leaves the rest alone: some lines look odd and are fine, and some could be
nicer but are not worth your colleague's time. The runner counts what you find and also
your false alarms.

Write one comment per line, as `file:line` and a sentence that says what goes wrong for
whom, for example `tickets.ts:12 two buyers can get the last seat`. Then write yes under
the last heading. A removed line has no number: use the number of the nearest line above it that has one.

## Your comments

coupon.test.ts:26 both sides use the same discount function, so a wrong discount is wrong on both sides and the customer pays it
coupon.test.ts:34 as good as no basket gets past this line, so a coupon that takes nothing off stays green
coupon.test.ts:19 no test asks whether a coupon stays below its limit, so without the limit a garden house gets 225.00 off
coupon.test.ts:12 no empty basket is ever made, and no 100% coupon either, and the examples that had them are gone

## Next time

## Ready? Write yes below once your answers are final.

yes

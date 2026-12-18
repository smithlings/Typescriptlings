Hints for this exercise, from far to near. Take one at a time.

## The test imports something that is not there

decide does not exist yet. Its rules are buried in renew, between the
awaits.

## Same rules, no awaits

decide takes a Subscription and a time and returns "skip", "cancel" or
"charge". Copy the conditions from renew in the same order; it needs no
deps at all.

## renew becomes the shell

renew loads, calls decide with deps.now(), and then acts per decision:
nothing for skip, save as canceled for cancel, charge and save for charge.
